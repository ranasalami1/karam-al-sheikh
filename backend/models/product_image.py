
from extensions import db


class ProductImage(db.Model):

    __tablename__ = "product_images"

    id = db.Column(db.Integer, primary_key=True)

    product_id = db.Column(
        db.Integer,
        db.ForeignKey("products.id", ondelete="CASCADE"),
        nullable=False
    )

    image_url = db.Column(
        db.String(500),
        nullable=False
    )

    image_type = db.Column(
        db.String(20),
        default="ai",
        nullable=False
    )

    is_primary = db.Column(
        db.Boolean,
        default=False,
        nullable=False
    )

    product = db.relationship(
        "Product",
        back_populates="images"
    )
