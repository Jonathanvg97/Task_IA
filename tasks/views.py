from drf_spectacular.utils import extend_schema, OpenApiParameter, OpenApiTypes
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework import  permissions, status
from rest_framework.response import Response
from rest_framework.decorators import action
from .models import Task
from .serializers import TaskSerializer, ChatbotSerializer
from .chatbot.intents import detect_intent
from datetime import datetime
from django.contrib.auth import get_user_model
from datetime import timedelta
from .chatbot.chatbot import create_task, complete_task, recommend_task, suggest_description
from core.viewsets import BaseViewSet, build_response

User = get_user_model()

STOPWORDS_COMPLETE = ["completa", "completá", "termina", "hecho", "tarea"]


@extend_schema(tags=["Tasks"])
class TaskViewSet(BaseViewSet):
    serializer_class = TaskSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if getattr(self, "swagger_fake_view", False):
            return Task.objects.none()

        user = self.request.user
        queryset = Task.objects.all() if user.role == "admin" else Task.objects.filter(user=user)

        user_id = self.request.query_params.get("user")
        done = self.request.query_params.get("done")

        if user.role == "admin" and user_id:
            queryset = queryset.filter(user_id=user_id)
        if done is not None:
            done_bool = str(done).lower() in ["true", "1"]
            queryset = queryset.filter(done=done_bool)

        return queryset.order_by("-created_at")

    def perform_create(self, serializer):
        user = self.request.user
        if user.role == "admin":
            serializer.save()
        else:
            serializer.save(user=user)
    
    def perform_update(self, serializer):
        user = self.request.user
        if user.role == "admin" and "user" in self.request.data:
            serializer.save()  # Admin puede reasignar
        else:
            serializer.save(user=user)

     # Documentación de filtros solo en `list`
    @extend_schema(
        tags=["Tasks"],
        parameters=[
            OpenApiParameter(
                name="user",
                description="Filtrar tareas por ID de usuario (solo admin)",
                required=False,
                type=OpenApiTypes.INT,
                location=OpenApiParameter.QUERY,
            ),
            OpenApiParameter(
                name="done",
                description="Filtrar por estado de la tarea (true/false)",
                required=False,
                type=OpenApiTypes.BOOL,
                location=OpenApiParameter.QUERY,
            ),
        ],
    )
    def list(self, request, *args, **kwargs):
        return super().list(request, *args, **kwargs)
    
    @action(detail=False, methods=["get"], url_path="summary")
    def summary(self, request, *args, **kwargs):
        try:
            user = request.user
            tasks = Task.objects.all() if user.role == "admin" else Task.objects.filter(user=user)

            # Pendientes por usuario
            pending_tasks = tasks.filter(done=False)
            pending_by_user = {}
            for t in pending_tasks:
                username = t.user.username
                pending_by_user.setdefault(username, []).append(t.title)

            # Tareas completadas en los últimos 7 días
            recent_done = tasks.filter(done=True, created_at__gte=datetime.now()-timedelta(days=7))
            recent_done_list = [f"{t.title} (por {t.user.username})" for t in recent_done]

            # Conteo por prioridad
            priority_count = {"high": 0, "medium": 0, "low": 0}
            for t in pending_tasks:
                priority_count[t.priority] += 1

            data = {
                "pending_by_user": pending_by_user,
                "recent_done": recent_done_list,
                "priority_count": priority_count
            }
            return build_response(True, status.HTTP_200_OK, data, "Summary retrieved successfully")
        except Exception as e:
            return build_response(False, status.HTTP_400_BAD_REQUEST, None, str(e))

@extend_schema(tags=["Chatbot"])
@extend_schema(request=ChatbotSerializer, responses=ChatbotSerializer)
@api_view(["POST"])
@permission_classes([IsAuthenticated])
def chatbot_view(request):
    try:
        message = request.data.get("message", "")
        user = request.user
        intent = detect_intent(message)

        if intent == "add":
            _, reply = create_task(message, user)
        elif intent == "show":
            tasks = Task.objects.filter(done=False)
            if user.role != "admin":
                tasks = tasks.filter(user=user)
            titles = [f"{t.title} (para {t.user.username}, prioridad: {t.priority})" for t in tasks]
            reply = f"Tus pendientes: {titles}"
        elif intent == "complete":
            reply = complete_task(message, user)
        elif intent == "recommend":
            pending_tasks = Task.objects.filter(done=False, user=user)
            reply = recommend_task(pending_tasks)
        else:
            reply = "No entendí tu petición. Prueba con: 'Agregar tarea', 'Mostrar pendientes', 'Completar tarea', 'Recomiéndame qué tarea hacer primero'."

        return build_response(True, status.HTTP_200_OK, {"reply": reply}, "Operación exitosa")

    except Exception as e:
        return build_response(False, status.HTTP_400_BAD_REQUEST, None, str(e))

@extend_schema(tags=["Chatbot"])
@extend_schema(request=ChatbotSerializer, responses=ChatbotSerializer)
@api_view(["POST"])
@permission_classes([IsAuthenticated])
def generate_task_description(request):
    """
    Genera una descripción sugerida para una tarea a partir del título.
    """
    title = request.data.get("message")
    if not title:
        return build_response(False, status.HTTP_400_BAD_REQUEST, None, "No se proporcionó un título.")

    description = suggest_description(title)
    return build_response(True, status.HTTP_200_OK, {
        "title": title,
        "suggested_description": description
    }, "Operación exitosa")




