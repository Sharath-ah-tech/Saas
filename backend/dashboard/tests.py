from django.test import TestCase
from django.urls import reverse
from django.contrib.auth import get_user_model
from django.core import signing
from .models import ActivityLog, EmailVerificationOTP

User = get_user_model()

class DashboardApiTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username="test@example.com",
            email="test@example.com",
            password="password123",
            first_name="Test User",
            is_active=True
        )
        self.token = signing.dumps({"user_id": self.user.id, "email": self.user.email}, salt="google-auth-salt")
        self.auth_headers = {"HTTP_AUTHORIZATION": f"Bearer {self.token}"}

    def test_health_endpoint(self):
        response = self.client.get(reverse("health"))
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["status"], "ok")

    def test_summary_endpoint_with_auth(self):
        response = self.client.get(reverse("dashboard-summary"), **self.auth_headers)
        payload = response.json()
        self.assertEqual(response.status_code, 200)
        self.assertIn("metrics", payload)
        self.assertIn("revenue", payload)

    def test_summary_endpoint_unauthorized(self):
        response = self.client.get(reverse("dashboard-summary"))
        self.assertEqual(response.status_code, 401)

    def test_email_registration_and_verification(self):
        reg_data = {
            "email": "new@example.com",
            "password": "newpassword123",
            "name": "New User"
        }
        response = self.client.post(
            reverse("email-register"),
            data=reg_data,
            content_type="application/json"
        )
        self.assertEqual(response.status_code, 200)
        payload = response.json()
        self.assertIn("otp", payload)
        otp = payload["otp"]

        new_user = User.objects.get(username="new@example.com")
        self.assertFalse(new_user.is_active)

        verify_data = {
            "email": "new@example.com",
            "otp": otp
        }
        response = self.client.post(
            reverse("verify-email"),
            data=verify_data,
            content_type="application/json"
        )
        self.assertEqual(response.status_code, 200)
        verify_payload = response.json()
        self.assertIn("token", verify_payload)

        new_user.refresh_from_db()
        self.assertTrue(new_user.is_active)

    def test_email_login(self):
        login_data = {
            "email": "test@example.com",
            "password": "password123"
        }
        response = self.client.post(
            reverse("email-login"),
            data=login_data,
            content_type="application/json"
        )
        self.assertEqual(response.status_code, 200)
        payload = response.json()
        self.assertIn("token", payload)
        self.assertEqual(payload["user"]["email"], "test@example.com")

    def test_action_logging_and_fetching(self):
        action_data = {
            "action_type": "EXPORT_REVENUE",
            "description": "User exported revenue chart data"
        }
        response = self.client.post(
            reverse("log-action"),
            data=action_data,
            content_type="application/json",
            **self.auth_headers
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["status"], "success")

        self.assertEqual(ActivityLog.objects.count(), 1)
        log = ActivityLog.objects.first()
        self.assertEqual(log.user, self.user)
        self.assertEqual(log.action_type, "EXPORT_REVENUE")

        response = self.client.get(reverse("action-logs"), **self.auth_headers)
        self.assertEqual(response.status_code, 200)
        logs = response.json()["logs"]
        self.assertEqual(len(logs), 1)
        self.assertEqual(logs[0]["action_type"], "EXPORT_REVENUE")
