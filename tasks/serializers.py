from rest_framework import serializers
from .models import Task
from django.contrib.auth import get_user_model

User = get_user_model()

class TaskSerializer(serializers.ModelSerializer):
    user = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.all(), required=False
    )
    class Meta:
        model = Task
        fields = "__all__"
        read_only_fields = ("id", "created_at")

    def validate(self, attrs):
        request = self.context.get("request")
        if request.user.role == "user":
            #forzar que siempre se asigne el usuario autenticado
            attrs["user"] = request.user
        else:
            # Si es admin y no envió user, asignamos el mismo
            if not attrs.get("user"):
                attrs["user"] = request.user

        return attrs


class ChatbotSerializer(serializers.Serializer):
    message = serializers.CharField()
    reply = serializers.CharField(read_only=True)