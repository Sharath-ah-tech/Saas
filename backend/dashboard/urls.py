from django.urls import path

from . import views


urlpatterns = [
    path("health/", views.health, name="health"),
    path("dashboard/summary/", views.dashboard_summary, name="dashboard-summary"),
    path("auth/google/", views.google_login, name="google-login"),
    path("auth/register/", views.email_register, name="email-register"),
    path("auth/verify-email/", views.verify_email, name="verify-email"),
    path("auth/login/", views.email_login, name="email-login"),
    path("dashboard/actions/", views.log_action, name="log-action"),
    path("dashboard/actions/logs/", views.action_logs, name="action-logs"),
]
