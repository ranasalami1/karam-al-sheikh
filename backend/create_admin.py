
from getpass import getpass

from werkzeug.security import generate_password_hash

from app import create_app
from extensions import db
from models import AdminUser


app = create_app()

with app.app_context():

    username = input("Admin username: ").strip()

    existing_admin = AdminUser.query.filter_by(
        username=username
    ).first()

    if existing_admin:
        print("This admin username already exists.")

    elif not username:
        print("Username cannot be empty.")

    else:
        password = getpass("Admin password (minimum 12 characters): ")
        confirm_password = getpass("Confirm password: ")

        if len(password) < 12:
            print("Password must contain at least 12 characters.")

        elif password != confirm_password:
            print("Passwords do not match.")

        else:
            admin = AdminUser(
                username=username,
                password_hash=generate_password_hash(password)
            )

            db.session.add(admin)
            db.session.commit()

            print("Admin account created successfully!")
