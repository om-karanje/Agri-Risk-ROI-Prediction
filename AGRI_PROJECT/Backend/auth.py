"""
AgriSampada - Farmer Authentication & User Management
JSON-backed user store with PBKDF2/SHA-256 password hashing and session management.
"""

import os
import json
import uuid
from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash
import config


def _load_users():
    if not os.path.exists(config.USERS_FILE):
        return []
    try:
        with open(config.USERS_FILE, "r", encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return []


def _save_users(users):
    with open(config.USERS_FILE, "w", encoding="utf-8") as f:
        json.dump(users, f, indent=2)


def _load_history():
    if not os.path.exists(config.HISTORY_FILE):
        return []
    try:
        with open(config.HISTORY_FILE, "r", encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return []


def _save_history(history):
    with open(config.HISTORY_FILE, "w", encoding="utf-8") as f:
        json.dump(history, f, indent=2)


def register_user(name, phone_or_email, password, state="", district=""):
    """Register a new farmer account."""
    name = name.strip()
    phone_or_email = phone_or_email.strip().lower()

    if not name or not phone_or_email or not password:
        return {"success": False, "error": "All fields are required."}

    users = _load_users()
    for u in users:
        if u["phone_or_email"].lower() == phone_or_email:
            return {"success": False, "error": "Account with this phone or email already exists."}

    user_id = str(uuid.uuid4())[:8]
    hashed_pw = generate_password_hash(password)
    user_record = {
        "id": user_id,
        "name": name,
        "phone_or_email": phone_or_email,
        "password_hash": hashed_pw,
        "state": state,
        "district": district,
        "created_at": datetime.now().isoformat()
    }
    users.append(user_record)
    _save_users(users)

    # Return safe user data (without password hash)
    return {
        "success": True,
        "user": {
            "id": user_id,
            "name": name,
            "phone_or_email": phone_or_email,
            "state": state,
            "district": district
        }
    }


def authenticate_user(phone_or_email, password):
    """Verify credentials and return user info."""
    phone_or_email = phone_or_email.strip().lower()
    users = _load_users()

    for u in users:
        if u["phone_or_email"].lower() == phone_or_email:
            if check_password_hash(u["password_hash"], password):
                return {
                    "success": True,
                    "user": {
                        "id": u["id"],
                        "name": u["name"],
                        "phone_or_email": u["phone_or_email"],
                        "state": u.get("state", ""),
                        "district": u.get("district", "")
                    }
                }
            else:
                return {"success": False, "error": "Invalid password."}

    return {"success": False, "error": "No account found with this phone or email."}


def get_user_by_id(user_id):
    """Retrieve user details without sensitive fields."""
    users = _load_users()
    for u in users:
        if u["id"] == user_id:
            return {
                "id": u["id"],
                "name": u["name"],
                "phone_or_email": u["phone_or_email"],
                "state": u.get("state", ""),
                "district": u.get("district", "")
            }
    return None


def add_prediction_history(user_id, prediction_record):
    """Save a prediction record for the farmer."""
    history = _load_history()
    record = {
        "id": str(uuid.uuid4())[:8],
        "user_id": user_id,
        "timestamp": datetime.now().isoformat(),
        **prediction_record
    }
    history.append(record)
    _save_history(history)
    return record


def get_prediction_history(user_id, limit=20):
    """Get history entries for a given user, newest first."""
    history = _load_history()
    user_records = [r for r in history if r.get("user_id") == user_id]
    user_records.sort(key=lambda x: x.get("timestamp", ""), reverse=True)
    return user_records[:limit]
