
import os
from uuid import uuid4
from decimal import Decimal, InvalidOperation

from PIL import Image, UnidentifiedImageError

from flask import (
    Blueprint,
    jsonify,
    request,
    current_app,
    send_from_directory,
    url_for
)

from flask_jwt_extended import jwt_required

from extensions import db
from models import Product, Category, ProductImage


# ==========================================
# 1. CREATE PRODUCTS BLUEPRINT
# ==========================================

products_bp = Blueprint(
    "products",
    __name__,
    url_prefix="/api/products"
)


# ==========================================
# 2. SERIALIZE PRODUCT
# ==========================================

def serialize_product(product):

    images = sorted(
        product.images,
        key=lambda image: not image.is_primary
    )

    return {
        "id": product.id,
        "name": product.name,
        "description": product.description,
        "price": str(product.price),
        "currency": product.currency,
        "is_available": product.is_available,

        "category": {
            "id": product.category.id,
            "name": product.category.name
        },

        "images": [
            {
                "id": image.id,
                "url": image.image_url,
                "type": image.image_type,
                "is_primary": image.is_primary
            }
            for image in images
        ]
    }


# ==========================================
# 3. GET ALL PRODUCTS (PUBLIC)
# ==========================================

@products_bp.route(
    "",
    methods=["GET"],
    strict_slashes=False
)
def get_products():

    query = Product.query.filter_by(
        is_available=True
    )

    # Optional category filter
    category_id = request.args.get("category_id")

    if category_id is not None:

        try:
            category_id = int(category_id)

        except ValueError:
            return jsonify({
                "error": "Invalid category ID"
            }), 400

        query = query.filter_by(
            category_id=category_id
        )

    products = query.order_by(
        Product.name.asc()
    ).all()

    result = [
        serialize_product(product)
        for product in products
    ]

    return jsonify({
        "count": len(result),
        "products": result
    }), 200


# ==========================================
# 4. ADD PRODUCT (ADMIN ONLY)
# ==========================================

@products_bp.route(
    "",
    methods=["POST"],
    strict_slashes=False
)
@jwt_required()
def create_product():

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "error": "A valid JSON object is required"
        }), 400

    # Get product information
    name = data.get("name")
    description = data.get("description")
    category_id = data.get("category_id")
    price_value = data.get("price")

    currency = data.get("currency", "USD")

    # Validate name
    if not isinstance(name, str) or not name.strip():
        return jsonify({
            "error": "Product name is required"
        }), 400

    name = name.strip()

    if len(name) > 150:
        return jsonify({
            "error": "Product name is too long"
        }), 400

    # Validate description
    if description is not None and not isinstance(description, str):
        return jsonify({
            "error": "Description must be text"
        }), 400

    # Validate category
    try:

        if isinstance(category_id, bool):
            raise ValueError()

        category_id = int(category_id)

    except (TypeError, ValueError):
        return jsonify({
            "error": "A valid category ID is required"
        }), 400

    category = Category.query.filter_by(
        id=category_id,
        is_active=True
    ).first()

    if not category:
        return jsonify({
            "error": "Category not found or inactive"
        }), 404

    # Validate price
    try:

        price = Decimal(str(price_value))

        if (
            not price.is_finite()
            or price <= 0
            or price > Decimal("99999999.99")
            or price.as_tuple().exponent < -2
        ):
            raise ValueError()

    except (InvalidOperation, ValueError, TypeError):
        return jsonify({
            "error": "Invalid price. Maximum two decimal places allowed."
        }), 400

    # Validate currency
    if not isinstance(currency, str):
        return jsonify({
            "error": "Currency must be text"
        }), 400

    currency = currency.strip().upper()

    if len(currency) != 3 or not currency.isalpha():
        return jsonify({
            "error": "Currency must be a three-letter code"
        }), 400

    # Validate images
    images_data = data.get("images", [])

    if not isinstance(images_data, list):
        return jsonify({
            "error": "Images must be a list"
        }), 400

    clean_images = []

    for index, image in enumerate(images_data):

        if not isinstance(image, dict):
            return jsonify({
                "error": "Each image must be an object"
            }), 400

        image_url = image.get("image_url")
        image_type = image.get("image_type", "ai")
        is_primary = image.get("is_primary", index == 0)

        if not isinstance(image_url, str) or not image_url.strip():
            return jsonify({
                "error": "Every image needs an image URL"
            }), 400

        image_url = image_url.strip()

        if len(image_url) > 500:
            return jsonify({
                "error": "Image URL is too long"
            }), 400

        if image_type not in ["ai", "real"]:
            return jsonify({
                "error": "Image type must be ai or real"
            }), 400

        if not isinstance(is_primary, bool):
            return jsonify({
                "error": "is_primary must be true or false"
            }), 400

        clean_images.append({
            "image_url": image_url,
            "image_type": image_type,
            "is_primary": is_primary
        })

    # Ensure only one primary image
    if clean_images:

        primary_count = sum(
            1 for image in clean_images
            if image["is_primary"]
        )

        if primary_count > 1:
            return jsonify({
                "error": "Only one primary image is allowed"
            }), 400

        if primary_count == 0:
            clean_images[0]["is_primary"] = True

    try:

        # Create product
        product = Product(
            name=name,
            description=description,
            category_id=category.id,
            price=price,
            currency=currency,
            is_available=True
        )

        db.session.add(product)

        # Generate product ID
        db.session.flush()

        # Add product images
        for image in clean_images:

            product_image = ProductImage(
                product_id=product.id,
                image_url=image["image_url"],
                image_type=image["image_type"],
                is_primary=image["is_primary"]
            )

            db.session.add(product_image)

        # Save product and images
        db.session.commit()

        return jsonify({
            "message": "Product created successfully",
            "product": serialize_product(product)
        }), 201

    except Exception:

        db.session.rollback()
        raise


# ==========================================
# 5. EDIT PRODUCT PRICE (ADMIN ONLY)
# ==========================================

@products_bp.route(
    "/<int:product_id>/price",
    methods=["PATCH"]
)
@jwt_required()
def update_product_price(product_id):

    data = request.get_json(silent=True)

    if not isinstance(data, dict) or "price" not in data:
        return jsonify({
            "error": "A new price is required"
        }), 400

    # Find product
    product = db.session.get(Product, product_id)

    if not product:
        return jsonify({
            "error": "Product not found"
        }), 404

    # Validate price
    try:

        price = Decimal(str(data["price"]))

        if (
            not price.is_finite()
            or price <= 0
            or price > Decimal("99999999.99")
            or price.as_tuple().exponent < -2
        ):
            raise ValueError()

    except (InvalidOperation, ValueError, TypeError):
        return jsonify({
            "error": "Invalid price"
        }), 400

    # Validate optional currency before changing anything
    currency = product.currency

    if "currency" in data:

        currency = data["currency"]

        if not isinstance(currency, str):
            return jsonify({
                "error": "Invalid currency"
            }), 400

        currency = currency.strip().upper()

        if len(currency) != 3 or not currency.isalpha():
            return jsonify({
                "error": "Currency must be a three-letter code"
            }), 400

    # Update product
    product.price = price
    product.currency = currency

    try:

        db.session.commit()

        return jsonify({
            "message": "Product price updated successfully",
            "product": serialize_product(product)
        }), 200

    except Exception:

        db.session.rollback()
        raise


# ==========================================
# 6. DELETE PRODUCT (ADMIN ONLY)
# ==========================================

@products_bp.route(
    "/<int:product_id>",
    methods=["DELETE"]
)
@jwt_required()
def delete_product(product_id):

    product = db.session.get(Product, product_id)

    if not product:
        return jsonify({
            "error": "Product not found"
        }), 404

    # Collect locally uploaded image filenames
    upload_prefix = "/api/products/uploads/"

    uploaded_files = []

    for image in product.images:

        image_path = image.image_url.split("?")[0]

        if image_path.startswith(upload_prefix):

            filename = image_path[len(upload_prefix):]

            if filename and "/" not in filename and "\\" not in filename:
                uploaded_files.append(filename)

    try:

        db.session.delete(product)

        db.session.commit()

        # Remove local image files after successful database deletion
        upload_folder = current_app.config["PRODUCT_UPLOAD_FOLDER"]

        for filename in uploaded_files:

            file_path = os.path.join(
                upload_folder,
                filename
            )

            try:
                if os.path.isfile(file_path):
                    os.remove(file_path)

            except OSError:
                current_app.logger.warning(
                    "Could not remove uploaded image: %s",
                    filename
                )

        return jsonify({
            "message": "Product deleted successfully"
        }), 200

    except Exception:

        db.session.rollback()
        raise


# ==========================================
# 7. UPLOAD PRODUCT IMAGE (ADMIN ONLY)
# ==========================================

@products_bp.route(
    "/<int:product_id>/images",
    methods=["POST"]
)
@jwt_required()
def upload_product_image(product_id):

    # Find product
    product = db.session.get(Product, product_id)

    if not product:
        return jsonify({
            "error": "Product not found"
        }), 404

    # Receive uploaded image
    image_file = request.files.get("image")

    if not image_file or not image_file.filename:
        return jsonify({
            "error": "Please select an image"
        }), 400

    # Allowed formats
    allowed_formats = {
        ".jpg": "JPEG",
        ".jpeg": "JPEG",
        ".png": "PNG",
        ".webp": "WEBP"
    }

    extension = os.path.splitext(
        image_file.filename
    )[1].lower()

    if extension not in allowed_formats:
        return jsonify({
            "error": "Only JPG, PNG and WEBP images are allowed"
        }), 400

    # Validate primary setting
    raw_primary = request.form.get(
        "is_primary",
        "true"
    ).lower()

    if raw_primary not in ["true", "false"]:
        return jsonify({
            "error": "is_primary must be true or false"
        }), 400

    make_primary = raw_primary == "true"

    # Verify actual image content
    try:

        image_file.stream.seek(0)

        with Image.open(image_file.stream) as image:

            if image.format != allowed_formats[extension]:
                return jsonify({
                    "error": "Image content does not match its extension"
                }), 400

            if image.width > 8000 or image.height > 8000:
                return jsonify({
                    "error": "Image dimensions are too large"
                }), 400

            image.verify()

        image_file.stream.seek(0)

    except (
        UnidentifiedImageError,
        OSError,
        Image.DecompressionBombError
    ):

        return jsonify({
            "error": "Invalid image file"
        }), 400

    # Generate unique filename
    filename = f"{uuid4().hex}{extension}"

    upload_folder = current_app.config[
        "PRODUCT_UPLOAD_FOLDER"
    ]

    os.makedirs(upload_folder, exist_ok=True)

    file_path = os.path.join(
        upload_folder,
        filename
    )

    try:

        # Save image file
        image_file.save(file_path)

        # Check existing primary images
        existing_primary = ProductImage.query.filter_by(
            product_id=product.id,
            is_primary=True
        ).all()

        if not existing_primary:
            make_primary = True

        # Replace AI primary image with real image
        if make_primary:

            for old_image in existing_primary:

                if old_image.image_type == "ai":
                    db.session.delete(old_image)

                else:
                    old_image.is_primary = False

        # Generate public image URL
        image_url = url_for(
            "products.serve_product_image",
            filename=filename
        )

        # Create image record
        new_image = ProductImage(
            product_id=product.id,
            image_url=image_url,
            image_type="real",
            is_primary=make_primary
        )

        db.session.add(new_image)

        # Save to PostgreSQL
        db.session.commit()

        return jsonify({
            "message": "Product image uploaded successfully",
            "image": {
                "id": new_image.id,
                "url": new_image.image_url,
                "type": new_image.image_type,
                "is_primary": new_image.is_primary
            }
        }), 201

    except Exception:

        db.session.rollback()

        if os.path.exists(file_path):
            os.remove(file_path)

        raise


# ==========================================
# 8. SERVE PRODUCT IMAGES (PUBLIC)
# ==========================================

@products_bp.route(
    "/uploads/<path:filename>",
    methods=["GET"]
)
def serve_product_image(filename):

    return send_from_directory(
        current_app.config["PRODUCT_UPLOAD_FOLDER"],
        filename
    )
