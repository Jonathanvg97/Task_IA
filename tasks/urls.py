from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import TaskViewSet, chatbot_view, generate_task_description

router = DefaultRouter()
router.register(r"", TaskViewSet, basename="tasks")

urlpatterns = [
    path("chatbot/", chatbot_view, name="chatbot"),
    path("chatbot/suggest-description/", generate_task_description, name="suggest_description"),
    path("", include(router.urls)),
]
