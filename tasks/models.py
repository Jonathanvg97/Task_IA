from django.db import models
from django.conf import settings
# Create your models here.
class Task(models.Model):
    PRIORITY_CHOICES = (
    ("low", "Baja"),
    ("medium", "Media"),
    ("high", "Alta"),
)
    title = models.CharField(max_length=200)
    description = models.TextField(max_length=1000, blank=False, null=False)
    done = models.BooleanField(default=False)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='tasks')
    created_at = models.DateTimeField(auto_now_add=True)
    due_date = models.DateField(blank=True, null=True)
    priority = models.CharField(max_length=10, choices=PRIORITY_CHOICES, default="low")
    
    def __str__(self):
        return f"{self.title} ({self.user})"

    