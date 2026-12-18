
from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token
from werkzeug.security import check_password_hash

from models import AdminUser

admin_auth_bp = Blueprint(
    "admin_auth",
    __name__,
    url_prefix="/api/admin"
)


@admin_auth_bp.route("/login", methods=["POST"])
def admin_login():

    data = request.get_json(silent=True) or {}

    username = data.get("username", "").strip()
    password = data.get("password", "")

    if not username or not password:
        return jsonify({
            "error": "Username and password are required"
        }), 400

    admin = AdminUser.query.filter_by(
        username=username,
        is_active=True
    ).first()

    if not admin or not check_password_hash(
        admin.password_hash,
        password
    ):
        return jsonify({
            "error": "Invalid username or password"
        }), 401

    token = create_access_token(
        identity=str(admin.id)
    )

    return jsonify({
        "message": "Login successful",
        "access_token": token,
        "token_type": "Bearer"
    }), 200
