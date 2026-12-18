
from extensions import db


class Restaurant(db.Model):

    __tablename__ = "restaurants"

    id = db.Column(db.Integer, primary_key=True)

    name = db.Column(
        db.String(150),
        nullable=False
    )

    slug = db.Column(
        db.String(160),
        unique=True, 
        nullable=False
    )

    created_at = db.Column(
        db.DateTime(timezone=True),
        server_default=db.func.now(),
        nullable=False
    )

    categories = db.relationship(
        "Category",
        back_populates="restaurant",
        cascade="all, delete-orphan"
    )
