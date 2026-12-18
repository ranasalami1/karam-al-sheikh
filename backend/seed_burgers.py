
from pathlib import Path

from app import create_app
from extensions import db
from models import Product, ProductImage, Category


app = create_app()

# Burger products and their prices
burgers = [
    {
        "name": "برغر كرم الشيخ لحم",
        "price": "8.50",
        "image": "beef-burger.png"
    },
    {
        "name": "برغر كرم الشيخ دجاج",
        "price": "7.00",
        "image": "chicken-burger.png"
    },
    {
        "name": "برغر مشروم",
        "price": "7.00",
        "image": "mushroom-burger.png"
    },
    {
        "name": "غولدن برغر",
        "price": "6.50",
        "image": "golden-burger.png"
    }
]


with app.app_context():

    # Find Burgers category
    category = Category.query.filter_by(
        name="Burgers",
        is_active=True
    ).first()

    if not category:
        raise Exception("Burgers category not found!")

    # Find image folder
    image_folder = (
        Path(app.config["PRODUCT_UPLOAD_FOLDER"])
    )

    # Verify all images exist before inserting
    for burger in burgers:

        image_path = image_folder / burger["image"]

        if not image_path.is_file():
            raise FileNotFoundError(
                f"Missing image: {image_path}"
            )

    # Insert products
    for burger in burgers:

        product = Product.query.filter_by(
            name=burger["name"],
            category_id=category.id
        ).first()

        if product:
            print(f"Already exists: {burger['name']}")

        else:
            product = Product(
                name=burger["name"],
                category_id=category.id,
                price=burger["price"],
                currency="USD",
                is_available=True
            )

            db.session.add(product)
            db.session.flush()

            print(f"Product created: {burger['name']}")

        # Check existing image
        existing_image = ProductImage.query.filter_by(
            product_id=product.id,
            image_url="/api/products/uploads/" + burger["image"]
        ).first()

        if not existing_image:

            product_image = ProductImage(
                product_id=product.id,
                image_url="/api/products/uploads/" + burger["image"],
                image_type="ai",
                is_primary=True
            )

            db.session.add(product_image)

            print(f"Image connected: {burger['image']}")

    db.session.commit()

    print("\nAll burger products processed successfully!")
