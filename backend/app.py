
from flask import Flask, jsonify
from flask_cors import CORS
from sqlalchemy import text

import models

from config import Config
from extensions import db, migrate
from routes.products import products_bp


# ==========================================
# 1. CREATE FLASK APPLICATION
# ==========================================

def create_app():

    app = Flask(__name__)

    # Load application configuration
    app.config.from_object(Config)

    # ======================================
    # 2. CONFIGURE CORS
    # ======================================

    # Allow Next.js frontend to communicate
    # with Flask API

    CORS(
        app,
        resources={
            r"/api/*": {
                "origins": [
                    "http://localhost:3000",
                    "http://127.0.0.1:3000"
                ]
            }
        }
    )

    # ======================================
    # 3. INITIALIZE DATABASE
    # ======================================

    db.init_app(app)

    # Initialize database migrations
    migrate.init_app(app, db)

    # ======================================
    # 4. REGISTER BLUEPRINTS
    # ======================================

    app.register_blueprint(products_bp)

    # ======================================
    # 5. HOME ROUTE
    # ======================================

    @app.route("/", methods=["GET"])
    def home():

        return jsonify({
            "message": "Welcome to Karam Al Sheikh",
            "status": "API is running"
        }), 200

    # ======================================
    # 6. API HEALTH CHECK
    # ======================================

    @app.route("/api/health", methods=["GET"])
    def health():

        return jsonify({
            "status": "healthy",
            "restaurant": "كرم الشيخ"
        }), 200

    # ======================================
    # 7. DATABASE CONNECTION TEST
    # ======================================

    @app.route("/api/health/database", methods=["GET"])
    def database_health():

        try:

            db.session.execute(text("SELECT 1"))

            return jsonify({
                "status": "healthy",
                "database": "connected"
            }), 200

        except Exception:

            db.session.rollback()

            app.logger.exception(
                "Database health check failed"
            )

            return jsonify({
                "status": "error",
                "database": "disconnected"
            }), 503

    return app


# ==========================================
# 8. APPLICATION INSTANCE
# ==========================================

app = create_app()


# ==========================================
# 9. RUN FLASK SERVER
# ==========================================

if __name__ == "__main__":

    app.run(
        host="127.0.0.1",
        port=5000,
        debug=True
    )
