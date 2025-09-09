from datetime import datetime
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from ..models import Task
from ..chatbot.intents import  predict_priority
from ..chatbot.parser import extract_user_and_due_date
from django.contrib.auth import get_user_model
import datetime
import os
from gpt4all import GPT4All


User = get_user_model()

# # Ruta absoluta al modelo (ajusta según tu proyecto)
MODEL_PATH = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "../../django_crud_api/models/llama-2-7b-ft-instruct-es.Q4_K_M.gguf")
)

model = GPT4All(MODEL_PATH, allow_download=False)

STOPWORDS_COMPLETE = ["completa", "completá", "termina", "hecho", "tarea"]

def clean_title_for_completion(message: str) -> str:
    title = message.lower()
    for word in STOPWORDS_COMPLETE:
        title = title.replace(word, "")
    return title.strip()

def create_task(message: str, user):
    title, due_date_str, username = extract_user_and_due_date(message)
    if not title:
        return None, "No entendí el título de la tarea."

    # Usuario asignado
    if username:
        if user.role != "admin":
            return None, "Solo un admin puede asignar tareas a otros usuarios."
        try:
            assigned_user = User.objects.get(username=username)
        except User.DoesNotExist:
            return None, f"No existe un usuario con username '{username}'."
    else:
        assigned_user = user

    # Fecha
    due_date = None
    if due_date_str:
        try:
            due_date = datetime.strptime(due_date_str, "%Y-%m-%d").date()
        except ValueError:
            return None, "Fecha inválida. Usa formato YYYY-MM-DD."

    priority = predict_priority(title)
    task = Task.objects.create(title=title, due_date=due_date, user=assigned_user, priority=priority)

    # Sugerencias
    existing_tasks = Task.objects.filter(user=assigned_user)
    titles = [t.title for t in existing_tasks]
    vectorizer = TfidfVectorizer().fit_transform(titles + [title])
    similarity = cosine_similarity(vectorizer[-1:], vectorizer[:-1])
    suggestions = [titles[i] for i, sim in enumerate(similarity[0]) if sim > 0.5]

    reply = f"Tarea creada: {task.title} para {assigned_user.username} (Prioridad: {task.priority})"
    if suggestions:
        reply += f". Tareas similares: {', '.join(suggestions)}"

    return task, reply

def complete_task(message: str, user):
    title = clean_title_for_completion(message)
    tasks = Task.objects.filter(user=user, done=False)
    task = tasks.filter(title__icontains=title).first() if title else tasks.order_by("-created_at").first()
    if task:
        task.done = True
        task.save()
        return f"Tarea completada: {task.title}"
    return "No encontré ninguna tarea con ese título, prueba con otra tarea o prueba con 'mostrar pendientes' para ver tus pendiente para marcar."

def to_timestamp(date_obj):
    """
    Convierte un objeto date/datetime en timestamp (float).
    Si es None, devuelve -inf para que no gane prioridad.
    """
    if not date_obj:
        return float("-inf")
    if isinstance(date_obj, datetime.date) and not isinstance(date_obj, datetime.datetime):
        date_obj = datetime.datetime.combine(date_obj, datetime.time.min)
    return date_obj.timestamp()

def recommend_task(user_tasks):
    if not user_tasks:
        return "No tienes tareas pendientes."
    
    # Usar el campo priority del modelo, no el clasificador
    priority_order = {"high": 3, "medium": 2, "low": 1}

    best_task = max(
        user_tasks,
        key=lambda t: (
            priority_order.get(t.priority, 0),   # prioridad alta > media > baja
            -to_timestamp(t.due_date),           # más próxima fecha de vencimiento
            -to_timestamp(getattr(t, "created_at", None)),  # más reciente
        )
    )

    # Explicación
    reason = f"Esta tarea tiene prioridad {best_task.priority}"
    if getattr(best_task, "due_date", None):
        reason += f" y vence el {best_task.due_date.strftime('%Y-%m-%d')}"

    return f"Te recomiendo hacer primero la tarea: '{best_task.title}'. {reason}."


import re

def suggest_description(title: str) -> str:
    prompt = f"""
Título de la tarea: "{title}"
Escribe una descripción breve (máximo 15 palabras), clara y en español.
Devuelve solo la descripción, sin explicaciones.
"""

    with model.chat_session():
        response = model.generate(
            prompt,
            max_tokens=40,
            temp=0.4,
            top_p=0.85,
            repeat_penalty=1.2
        )

    # Limpiar espacios y saltos
    description = response.strip()

    # --- FILTRO DURO ---
    # Eliminar cualquier cosa que no sea letras, números, signos de puntuación simples
    description = re.sub(r"[^a-zA-ZáéíóúÁÉÍÓÚñÑ0-9 ,.-]", "", description)

    # Quitar basura como "eres", "asistente", "ejemplo"
    blacklist = ["genera", "eres", "asistente", "ejemplo", "descripciones", "tareas"]
    for bad in blacklist:
        description = description.replace(bad, "").strip()

    # Cortar si se alargó
    description = description.split(".")[0].strip()

    # Asegurar punto final
    if not description.endswith("."):
        description += "."

    # --- FALLBACK ---
    if len(description.split()) < 3:  
        description = f"Descripción breve para la tarea '{title}'.".strip()

    return description
