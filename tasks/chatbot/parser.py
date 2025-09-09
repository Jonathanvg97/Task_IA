import re
from datetime import datetime, timedelta

# Diccionario para días de la semana
DAYS_MAP = {
    "lunes": 0,
    "martes": 1,
    "miércoles": 2,
    "miercoles": 2,
    "jueves": 3,
    "viernes": 4,
    "sábado": 5,
    "sabado": 5,
    "domingo": 6,
}

def parse_relative_date(word: str) -> datetime | None:
    """Convierte palabras como 'hoy', 'mañana', 'pasado mañana', o días de la semana a fecha."""
    today = datetime.today()
    word = word.lower()

    if word == "hoy":
        return today
    elif word == "mañana":
        return today + timedelta(days=1)
    elif word == "pasado mañana":
        return today + timedelta(days=2)
    elif word in DAYS_MAP:
        weekday_target = DAYS_MAP[word]
        days_ahead = (weekday_target - today.weekday() + 7) % 7
        days_ahead = days_ahead or 7  # si es hoy, saltar a la siguiente semana
        return today + timedelta(days=days_ahead)
    return None

def extract_task_info(message: str) -> tuple[str | None, str | None]:
    """
    Extrae título y fecha aproximada de un mensaje tipo:
    "Agrega tarea entregar informe mañana"
    Retorna: (titulo:str, due_date_str:str|None)
    """
    title = None
    due_date_str = None

    # Buscar fecha en formato yyyy-mm-dd
    date_match = re.search(r"\b(\d{4}-\d{2}-\d{2})\b", message)
    if date_match:
        due_date_str = date_match.group(1)
    else:
        # Buscar palabras relativas
        for word in ["hoy", "mañana", "pasado mañana"] + list(DAYS_MAP.keys()):
            if word in message.lower():
                date_obj = parse_relative_date(word)
                if date_obj:
                    due_date_str = date_obj.strftime("%Y-%m-%d")
                    break

    # Detectar título: todo lo que venga después de "agrega", "añade", "crear", etc.
    match = re.search(r"(agrega|añade|crear|add)\s+tarea?:?\s*(.*)", message, re.IGNORECASE)
    if match:
        title = match.group(2).strip()
        # Eliminar parte de "para <username>" del título
        title = re.sub(r"\s+para\s+\w+", "", title, flags=re.IGNORECASE).strip()

    return title, due_date_str

def extract_user_and_due_date(message: str) -> tuple[str | None, str | None, str | None]:
    """
    Extrae título, fecha y nombre de usuario (solo admins)
    Ejemplo: "Agrega tarea entregar informe para Jonathan mañana"
    Retorna: (title:str, due_date_str:str|None, username:str|None)
    """
    title, due_date_str = extract_task_info(message)

    # Buscar usuario con patrón "para <username>"
    user_match = re.search(r"para (\w+)", message)
    username = user_match.group(1) if user_match else None

    return title, due_date_str, username
