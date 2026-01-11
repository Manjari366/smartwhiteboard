from __future__ import annotations

import base64
from typing import Any

from django.contrib import messages
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.decorators import login_required
from django.contrib.auth.models import User
from django.http import HttpRequest, HttpResponse, JsonResponse
from django.shortcuts import get_object_or_404, redirect, render
from django.views.decorators.http import require_POST

from .models import Drawing, Note


def _validate_password(password: str) -> tuple[bool, str | None]:
    """
    Custom password validation to match the requested rules:
    - Length 8–12
    - At least 1 uppercase, 1 lowercase, 2 digits, 1 special (@#$!%&)
    """

    specials = "@#$!%&"
    if not (8 <= len(password) <= 12):
        return False, "Password must be 8–12 characters long."

    has_upper = any(c.isupper() for c in password)
    has_lower = any(c.islower() for c in password)
    digits = sum(c.isdigit() for c in password)
    has_special = any(c in specials for c in password)

    if not has_upper:
        return False, "Password must contain at least one uppercase letter."
    if not has_lower:
        return False, "Password must contain at least one lowercase letter."
    if digits < 2:
        return False, "Password must contain at least two digits."
    if not has_special:
        return False, "Password must contain at least one special character (@#$!%&)."

    return True, None


def register_view(request: HttpRequest) -> HttpResponse:
    if request.method == "POST":
        username = request.POST.get("username", "").strip()
        email = request.POST.get("email", "").strip()
        password = request.POST.get("password", "")
        confirm_password = request.POST.get("confirm_password", "")

        # Basic form validation
        if not username or not email or not password or not confirm_password:
            messages.error(request, "All fields are required.")
            return render(request, "register.html")

        if password != confirm_password:
            messages.error(request, "Passwords do not match.")
            return render(request, "register.html", {"username": username, "email": email})

        is_valid, error_msg = _validate_password(password)
        if not is_valid:
            messages.error(request, error_msg or "Invalid password.")
            return render(request, "register.html", {"username": username, "email": email})

        if User.objects.filter(username=username).exists():
            messages.error(request, "Username already taken.")
            return render(request, "register.html", {"email": email})

        if User.objects.filter(email=email).exists():
            messages.error(request, "Email already registered.")
            return render(request, "register.html", {"username": username})

        # Create user – this uses Django's password hashing
        User.objects.create_user(username=username, email=email, password=password)
        messages.success(request, "Registration successful! Please log in.")
        return redirect("login")

    return render(request, "register.html")


def login_view(request: HttpRequest) -> HttpResponse:
    if request.user.is_authenticated:
        return redirect("dashboard")

    if request.method == "POST":
        username = request.POST.get("username", "").strip()
        password = request.POST.get("password", "")

        user = authenticate(request, username=username, password=password)
        if user is not None:
            login(request, user)
            return redirect("dashboard")

        messages.error(request, "Invalid username or password.")

    return render(request, "login.html")


@login_required
def logout_view(request: HttpRequest) -> HttpResponse:
    logout(request)
    return redirect("login")


@login_required
def dashboard_view(request: HttpRequest) -> HttpResponse:
    return render(request, "dashboard.html")


@login_required
def paint_view(request: HttpRequest) -> HttpResponse:
    drawings = Drawing.objects.filter(user=request.user).order_by("-created_at")
    return render(request, "paint.html", {"drawings": drawings})


@login_required
def notepad_view(request: HttpRequest) -> HttpResponse:
    notes = Note.objects.filter(user=request.user).order_by("-created_at")
    return render(request, "notepad.html", {"notes": notes})


@login_required
def game_view(request: HttpRequest) -> HttpResponse:
    return render(request, "game.html")


@login_required
@require_POST
def save_drawing(request: HttpRequest) -> JsonResponse:
    image_data = request.POST.get("image_data", "")
    if not image_data:
        return JsonResponse({"success": False, "error": "No image data provided."}, status=400)

    # Basic sanity check: must look like a data URL
    if not image_data.startswith("data:image"):
        return JsonResponse({"success": False, "error": "Invalid image data."}, status=400)

    drawing = Drawing.objects.create(user=request.user, image_data=image_data)
    return JsonResponse(
        {
            "success": True,
            "id": drawing.id,
            "created_at": drawing.created_at.strftime("%Y-%m-%d %H:%M"),
        }
    )


@login_required
def load_drawing(request: HttpRequest, drawing_id: int) -> JsonResponse:
    drawing = get_object_or_404(Drawing, pk=drawing_id, user=request.user)
    return JsonResponse({"success": True, "image_data": drawing.image_data})


@login_required
@require_POST
def save_note(request: HttpRequest) -> JsonResponse:
    note_text = request.POST.get("note_text", "").strip()
    if not note_text:
        return JsonResponse({"success": False, "error": "Note text cannot be empty."}, status=400)

    note = Note.objects.create(user=request.user, note_text=note_text)
    return JsonResponse(
        {
            "success": True,
            "id": note.id,
            "created_at": note.created_at.strftime("%Y-%m-%d %H:%M"),
        }
    )


@login_required
def load_note(request: HttpRequest, note_id: int) -> JsonResponse:
    note = get_object_or_404(Note, pk=note_id, user=request.user)
    return JsonResponse({"success": True, "note_text": note.note_text})




