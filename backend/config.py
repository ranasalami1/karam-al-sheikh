
import os

from dotenv import load_dotenv
from sqlalchemy import URL


# ==========================================
# 1. LOAD ENVIRONMENT VARIABLES
# ==========================================

load_dotenv()


# ==========================================
# 2. APPLICATION CONFIGURATION
# ==========================================

class Config:

    # Application security key
    SECRET_KEY = os.getenv("SECRET_KEY")

    # JWT authentication key
    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY") or SECRET_KEY

    # ======================================
    # 3. POSTGRESQL DATABASE CONFIGURATION
    # ======================================

    SQLALCHEMY_DATABASE_URI = URL.create(
        drivername="postgresql+psycopg",
        username=os.getenv("PG_USER"),
        password=os.getenv("PG_PASSWORD"),
        host=os.getenv("PG_HOST"),
        port=int(os.getenv("PG_PORT", "5432")),
        database=os.getenv("PG_DATABASE")
    ).render_as_string(hide_password=False)

    SQLALCHEMY_TRACK_MODIFICATIONS = False

    # ======================================
    # 4. PRODUCT IMAGE STORAGE
    # ======================================

    BASE_DIR = os.path.abspath(
        os.path.dirname(__file__)
    )

    PRODUCT_UPLOAD_FOLDER = os.path.join(
        BASE_DIR,
        "uploads",
        "products"
    )

    # Maximum upload size: 5 MB
    MAX_CONTENT_LENGTH = 5 * 1024 * 1024
