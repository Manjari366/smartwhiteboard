from django.conf import settings
from django.db import models


class Drawing(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    image_data = models.TextField()  # Base64 encoded PNG/JPEG
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self) -> str:
        return f"Drawing #{self.pk} by {self.user.username}"


class Note(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    note_text = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self) -> str:
        return f"Note #{self.pk} by {self.user.username}"



