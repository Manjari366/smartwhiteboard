from django.urls import path

from . import views

urlpatterns = [
    path("", views.login_view, name="login"),
    path("register/", views.register_view, name="register"),
    path("dashboard/", views.dashboard_view, name="dashboard"),
    path("logout/", views.logout_view, name="logout"),
    path("paint/", views.paint_view, name="paint"),
    path("notepad/", views.notepad_view, name="notepad"),
    path("game/", views.game_view, name="game"),
    # API endpoints
    path("api/save-drawing/", views.save_drawing, name="save_drawing"),
    path("api/load-drawing/<int:drawing_id>/", views.load_drawing, name="load_drawing"),
    path("api/save-note/", views.save_note, name="save_note"),
    path("api/load-note/<int:note_id>/", views.load_note, name="load_note"),
]



