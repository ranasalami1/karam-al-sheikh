
from app import create_app
from extensions import db
from models import Restaurant, Category


app = create_app()

with app.app_context():

    # Find the restaurant
    restaurant = Restaurant.query.filter_by(
        slug="karam-al-sheikh"
    ).first()

    # Create restaurant if it doesn't exist
    if not restaurant:

        restaurant = Restaurant(
            name="كرم الشيخ",
            slug="karam-al-sheikh"
        )

        db.session.add(restaurant)
        db.session.flush()

        print("Restaurant created!")

    else:
        print("Restaurant already exists.")

    # Temporary starter categories
    category_names = [
        "Burgers",
        "Sandwiches",
        "Pizza",
        "Salads",
        "Drinks",
        "Desserts"
    ]

    # Add categories if missing
    for category_name in category_names:

        existing_category = Category.query.filter_by(
            restaurant_id=restaurant.id,
            name=category_name
        ).first()

        if not existing_category:

            category = Category(
                restaurant_id=restaurant.id,
                name=category_name
            )

            db.session.add(category)

            print(f"Category added: {category_name}")

    db.session.commit()

    print("Database seeding completed!")
