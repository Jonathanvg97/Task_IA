import unicodedata
from typing import Dict, List


def remove_accents(text: str) -> str:
    """
    Convierte 'áéíóú' -> 'aeiou' para mejorar la coincidencia.
    """
    return "".join(
        c for c in unicodedata.normalize("NFD", text)
        if unicodedata.category(c) != "Mn"
    )


# Diccionario de intenciones con palabras clave
INTENT_KEYWORDS: Dict[str, List[str]] = {
    "add": ["agrega", "añade", "crear", "add", "nueva", "poner"],
    "show": ["muestra", "pendientes", "ver", "listar", "show"],
    "complete": ["completa", "termina", "hecho", "finaliza", "complete"],
    "recommend": ["recomienda", "sugerencia", "prioridad", "aconseja"],
}


def detect_intent(message: str) -> str:
    """
    Detecta la intención del mensaje del usuario.
    Retorna: "add", "show", "complete", "recommend" o "unknown".
    """
    msg = remove_accents(message.lower())
    for intent, keywords in INTENT_KEYWORDS.items():
        if any(word in msg for word in keywords):
            return intent
    return "unknown"


def predict_priority(title: str) -> str:
    """
    Regla básica para determinar prioridad en función del título.
    """
    title = title.lower()
    if "hoy" in title or "urgente" in title:
        return "high"
    elif "mañana" in title or "importante" in title:
        return "medium"
    else:
        return "low"
