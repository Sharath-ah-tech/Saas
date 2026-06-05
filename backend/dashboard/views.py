from django.http import JsonResponse
from django.contrib.auth import get_user_model
from django.core import signing
from django.views.decorators.csrf import csrf_exempt
import json
import os
from google.oauth2 import id_token
from google.auth.transport import requests

User = get_user_model()


AUTH_TOKEN_SALT = "google-auth-salt"
AUTH_TOKEN_MAX_AGE = 86400


def health(_request):
    return JsonResponse({"status": "ok", "service": "django-api"})


@csrf_exempt
def google_login(request):
    if request.method != "POST":
        return JsonResponse({"error": "Method not allowed"}, status=405)
    
    try:
        body = json.loads(request.body)
        credential = body.get("credential")
        if not credential:
            return JsonResponse({"error": "No credential provided"}, status=400)
        
        client_id = os.getenv("GOOGLE_CLIENT_ID")
        if not client_id:
            return JsonResponse({"error": "Google client ID is not configured"}, status=500)

        idinfo = id_token.verify_oauth2_token(
            credential,
            requests.Request(),
            audience=client_id,
        )

        email = idinfo.get("email")
        if not email:
            return JsonResponse({"error": "Email missing from Google token"}, status=400)

        if not idinfo.get("email_verified"):
            return JsonResponse({"error": "Google email not verified"}, status=400)

        name = idinfo.get("name", "")
        first_name = idinfo.get("given_name", name)
        last_name = idinfo.get("family_name", "")
        picture = idinfo.get("picture", "")

        user, created = User.objects.get_or_create(
            username=email,
            defaults={
                "email": email,
                "first_name": first_name,
                "last_name": last_name,
            }
        )

        if not created:
            user.email = email
            user.first_name = first_name
            user.last_name = last_name
            user.save()

        token = signing.dumps({"user_id": user.id, "email": user.email}, salt=AUTH_TOKEN_SALT)

        return JsonResponse({
            "token": token,
            "user": {
                "email": user.email,
                "name": f"{user.first_name} {user.last_name}".strip() or user.email,
                "picture": picture
            }
        })

    except ValueError as e:
        return JsonResponse({"error": f"Invalid Google token: {str(e)}"}, status=400)
    except Exception as e:
        return JsonResponse({"error": f"Authentication failed: {str(e)}"}, status=500)


def dashboard_summary(request):
    auth_header = request.headers.get("Authorization", "")
    if not auth_header.startswith("Bearer "):
        return JsonResponse({"error": "Authentication credentials were not provided."}, status=401)

    token = auth_header.split(" ", 1)[1]
    try:
        data = signing.loads(token, salt=AUTH_TOKEN_SALT, max_age=AUTH_TOKEN_MAX_AGE)
    except signing.SignatureExpired:
        return JsonResponse({"error": "Token has expired."}, status=401)
    except signing.BadSignature:
        return JsonResponse({"error": "Invalid token."}, status=401)

    user_id = data.get("user_id")
    try:
        User.objects.get(id=user_id)
    except User.DoesNotExist:
        return JsonResponse({"error": "User does not exist."}, status=401)
    return JsonResponse(
        {
            "metrics": [
                {
                    "label": "Monthly revenue",
                    "value": "$128.4K",
                    "change": "+12.5%",
                    "tone": "positive",
                },
                {
                    "label": "Active customers",
                    "value": "8,492",
                    "change": "+7.2%",
                    "tone": "positive",
                },
                {
                    "label": "Trial conversion",
                    "value": "18.7%",
                    "change": "-1.4%",
                    "tone": "negative",
                },
                {
                    "label": "Open tickets",
                    "value": "146",
                    "change": "-9.8%",
                    "tone": "positive",
                },
            ],
            "revenue": [
                {"month": "Jan", "value": 72},
                {"month": "Feb", "value": 81},
                {"month": "Mar", "value": 78},
                {"month": "Apr", "value": 94},
                {"month": "May", "value": 103},
                {"month": "Jun", "value": 128},
            ],
            "accounts": [
                {
                    "company": "Northstar Labs",
                    "plan": "Enterprise",
                    "status": "Healthy",
                    "mrr": "$18,400",
                },
                {
                    "company": "BrightOps",
                    "plan": "Scale",
                    "status": "Watch",
                    "mrr": "$9,850",
                },
                {
                    "company": "Atlas Finance",
                    "plan": "Enterprise",
                    "status": "Healthy",
                    "mrr": "$22,100",
                },
                {
                    "company": "Pixel Foundry",
                    "plan": "Starter",
                    "status": "New",
                    "mrr": "$1,240",
                },
            ],
            "customer_segments": [
                {
                    "name": "Expansion ready",
                    "count": "184",
                    "signal": "Usage above plan limit",
                    "priority": "High",
                },
                {
                    "name": "Churn watch",
                    "count": "37",
                    "signal": "Seats inactive for 14 days",
                    "priority": "Urgent",
                },
                {
                    "name": "New onboarding",
                    "count": "92",
                    "signal": "Setup checklist incomplete",
                    "priority": "Medium",
                },
            ],
            "workspaces": [
                {
                    "name": "Atlas Finance",
                    "region": "US East",
                    "seats": "428 / 500",
                    "usage": "86%",
                    "owner": "Maya Chen",
                },
                {
                    "name": "Northstar Labs",
                    "region": "EU West",
                    "seats": "312 / 350",
                    "usage": "89%",
                    "owner": "Jon Bell",
                },
                {
                    "name": "BrightOps",
                    "region": "US West",
                    "seats": "118 / 160",
                    "usage": "74%",
                    "owner": "Priya Rao",
                },
            ],
            "support": [
                {
                    "queue": "Billing",
                    "open": 18,
                    "sla": "92%",
                    "next_action": "Review failed renewal batch",
                },
                {
                    "queue": "Technical",
                    "open": 46,
                    "sla": "87%",
                    "next_action": "Escalate webhook delays",
                },
                {
                    "queue": "Onboarding",
                    "open": 29,
                    "sla": "96%",
                    "next_action": "Send workspace import guide",
                },
            ],
            "security": [
                {"label": "MFA coverage", "value": "94%", "state": "Strong"},
                {"label": "SSO tenants", "value": "68", "state": "Growing"},
                {"label": "SCIM sync issues", "value": "3", "state": "Review"},
                {"label": "Open audit events", "value": "12", "state": "Monitor"},
            ],
            "help_topics": [
                "Reset a customer admin password",
                "Export audit logs for a tenant",
                "Move seats between workspaces",
                "Prepare SOC 2 evidence packet",
            ],
            "settings": [
                {"label": "Billing alerts", "status": "Enabled"},
                {"label": "Workspace auto-archive", "status": "30 days"},
                {"label": "Support assignment", "status": "Round-robin"},
                {"label": "Security digest", "status": "Weekly"},
            ],
        }
    )


@csrf_exempt
def email_register(request):
    if request.method != "POST":
        return JsonResponse({"error": "Method not allowed"}, status=405)
    
    try:
        import random
        body = json.loads(request.body)
        email = body.get("email")
        password = body.get("password")
        name = body.get("name", "")

        if not email or not password:
            return JsonResponse({"error": "Email and password are required"}, status=400)

        existing_user = User.objects.filter(username=email).first()
        if existing_user:
            if existing_user.is_active:
                return JsonResponse({"error": "Email is already registered"}, status=400)
            else:
                existing_user.delete()

        user = User.objects.create_user(
            username=email,
            email=email,
            password=password,
            first_name=name,
            is_active=False
        )

        otp = f"{random.randint(100000, 999999)}"
        from .models import EmailVerificationOTP
        EmailVerificationOTP.objects.update_or_create(
            email=email,
            defaults={"otp": otp}
        )

        return JsonResponse({
            "message": "OTP verification code sent.",
            "email": email,
            "otp": otp
        })
    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)


@csrf_exempt
def verify_email(request):
    if request.method != "POST":
        return JsonResponse({"error": "Method not allowed"}, status=405)

    try:
        body = json.loads(request.body)
        email = body.get("email")
        otp = body.get("otp")

        if not email or not otp:
            return JsonResponse({"error": "Email and OTP are required"}, status=400)

        from .models import EmailVerificationOTP
        otp_record = EmailVerificationOTP.objects.filter(email=email, otp=otp).first()
        if not otp_record:
            return JsonResponse({"error": "Invalid verification code"}, status=400)

        user = User.objects.filter(username=email, is_active=False).first()
        if not user:
            return JsonResponse({"error": "User not found or already verified"}, status=400)

        user.is_active = True
        user.save()
        otp_record.delete()

        token = signing.dumps({"user_id": user.id, "email": user.email}, salt=AUTH_TOKEN_SALT)
        return JsonResponse({
            "token": token,
            "user": {
                "email": user.email,
                "name": f"{user.first_name} {user.last_name}".strip() or user.email,
            }
        })
    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)


@csrf_exempt
def email_login(request):
    if request.method != "POST":
        return JsonResponse({"error": "Method not allowed"}, status=405)

    try:
        body = json.loads(request.body)
        email = body.get("email")
        password = body.get("password")

        if not email or not password:
            return JsonResponse({"error": "Email and password are required"}, status=400)

        from django.contrib.auth import authenticate
        user = authenticate(username=email, password=password)
        if user is None:
            return JsonResponse({"error": "Invalid email or password"}, status=400)

        if not user.is_active:
            return JsonResponse({"error": "Please verify your email before signing in"}, status=400)

        token = signing.dumps({"user_id": user.id, "email": user.email}, salt=AUTH_TOKEN_SALT)
        return JsonResponse({
            "token": token,
            "user": {
                "email": user.email,
                "name": f"{user.first_name} {user.last_name}".strip() or user.email,
            }
        })
    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)


@csrf_exempt
def log_action(request):
    if request.method != "POST":
        return JsonResponse({"error": "Method not allowed"}, status=405)

    auth_header = request.headers.get("Authorization", "")
    if not auth_header.startswith("Bearer "):
        return JsonResponse({"error": "Authentication credentials were not provided."}, status=401)

    token = auth_header.split(" ", 1)[1]
    try:
        data = signing.loads(token, salt=AUTH_TOKEN_SALT, max_age=AUTH_TOKEN_MAX_AGE)
    except signing.SignatureExpired:
        return JsonResponse({"error": "Token has expired."}, status=401)
    except signing.BadSignature:
        return JsonResponse({"error": "Invalid token."}, status=401)

    user_id = data.get("user_id")
    try:
        user = User.objects.get(id=user_id)
    except User.DoesNotExist:
        return JsonResponse({"error": "User does not exist."}, status=401)

    try:
        body = json.loads(request.body)
        action_type = body.get("action_type")
        description = body.get("description", "")

        if not action_type:
            return JsonResponse({"error": "action_type is required"}, status=400)

        from .models import ActivityLog
        ActivityLog.objects.create(user=user, action_type=action_type, description=description)
        return JsonResponse({"status": "success"})
    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)


@csrf_exempt
def action_logs(request):
    if request.method != "GET":
        return JsonResponse({"error": "Method not allowed"}, status=405)

    auth_header = request.headers.get("Authorization", "")
    if not auth_header.startswith("Bearer "):
        return JsonResponse({"error": "Authentication credentials were not provided."}, status=401)

    token = auth_header.split(" ", 1)[1]
    try:
        data = signing.loads(token, salt=AUTH_TOKEN_SALT, max_age=AUTH_TOKEN_MAX_AGE)
    except signing.SignatureExpired:
        return JsonResponse({"error": "Token has expired."}, status=401)
    except signing.BadSignature:
        return JsonResponse({"error": "Invalid token."}, status=401)

    user_id = data.get("user_id")
    try:
        user = User.objects.get(id=user_id)
    except User.DoesNotExist:
        return JsonResponse({"error": "User does not exist."}, status=401)

    try:
        from .models import ActivityLog
        logs = ActivityLog.objects.filter(user=user).order_by("-timestamp")[:20]
        log_list = [{
            "action_type": log.action_type,
            "description": log.description,
            "timestamp": log.timestamp.isoformat()
        } for log in logs]
        return JsonResponse({"logs": log_list})
    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)

