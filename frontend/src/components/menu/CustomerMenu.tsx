"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import type { Product } from "@/services/api";

import {
  getProducts,
  getProductImageUrl,
} from "@/services/api";

// ==========================================
// 1. PRODUCT DISPLAY NAMES
// ==========================================

const englishNames: Record<string, string> = {
  "برغر كرم الشيخ لحم": "Karam El Sheikh Beef Burger",
  "برغر كرم الشيخ دجاج": "Karam El Sheikh Chicken Burger",
  "برغر مشروم": "Mushroom Burger",
  "غولدن برغر": "Golden Burger",
};

// ==========================================
// 2. PRODUCT DISPLAY ORDER
// ==========================================

const productPriority: Record<string, number> = {
  "برغر كرم الشيخ لحم": 1,
  "برغر كرم الشيخ دجاج": 2,
  "برغر مشروم": 3,
  "غولدن برغر": 4,
  "Classic Burger": 5,
};

// ==========================================
// 3. CUSTOMER MENU COMPONENT
// ==========================================

// Best Sellers points to the same products and prices as the main menu.
const kasBestIds = new Set<number>([15, 17, 27, 35, 36]);
export default function CustomerMenu() {
  const [products, setProducts] = useState<Product[]>([]);

  const [selectedCategory, setSelectedCategory] =
    useState("All");

  const [search, setSearch] = useState("");

  const [selectedProduct, setSelectedProduct] =
    useState<Product | null>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  // ========================================
  // 4. FETCH PRODUCTS FROM FLASK
  // ========================================

  useEffect(() => {
    let active = true;

    async function loadProducts() {
      try {
        setLoading(true);

        const data = await getProducts();

        if (active) {
          setProducts(data);
          setError("");
        }
      } catch (err) {
        console.error("Products loading error:", err);

        if (active) {
          setError(
            "Unable to load the menu. Please try again."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadProducts();

    return () => {
      active = false;
    };
  }, []);

  // ========================================
  // 5. BUILD CATEGORIES
  // ========================================

  const categories = useMemo(() => {
    const uniqueCategories = Array.from(
      new Map(
        products.map((product) => [
          product.category.id,
          product.category,
        ])
      ).values()
    );

    return [
      { id: 0, name: "All" },
      ...(products.some(p => kasBestIds.has(p.id)) ? [{ id: -1, name: "Best Sellers" }] : []),
      ...uniqueCategories,
    ];
  }, [products]);

  // ========================================
  // 6. DISPLAY ENGLISH PRODUCT NAMES
  // ========================================

  function displayName(product: Product) {
    return englishNames[product.name] || product.name;
  }

  // ========================================
  // 7. FILTER AND SORT PRODUCTS
  // ========================================

  const filteredProducts = useMemo(() => {
    return products
      .filter((product) => {
        const matchesCategory =
          selectedCategory === "Best Sellers"
            ? kasBestIds.has(product.id)
            : selectedCategory === "All" || product.category.name === selectedCategory;

        const englishName =
          englishNames[product.name] || product.name;

        const matchesSearch =
          (product.description ?? "").toLowerCase().includes(search.toLowerCase()) ||
          englishName
            .toLowerCase()
            .includes(search.toLowerCase()) ||
          product.name
            .toLowerCase()
            .includes(search.toLowerCase());

        return matchesCategory && matchesSearch;
      })
      .sort((a, b) => {
        return (
          (productPriority[a.name] ?? 99) -
          (productPriority[b.name] ?? 99)
        );
      });
  }, [products, selectedCategory, search]);

  // ========================================
  // 8. GET PRODUCT PRIMARY IMAGE
  // ========================================

  function getPrimaryImage(product: Product) {
    return (
      product.images.find((image) => image.is_primary) ||
      product.images[0] ||
      null
    );
  }

  // ========================================
  // 9. RENDER CUSTOMER MENU
  // ========================================

  return (
    <main className="customer-menu">

      {/* HEADER */}

      <header className="menu-header">

        <a href="/" className="menu-brand">

          <span className="menu-brand-crown">
            ♛
          </span>

          <span className="menu-brand-arabic">
            كرم الشيخ
          </span>

          <span className="menu-brand-english">
            KARAM EL SHEIKH
          </span>

        </a>

        <div className="menu-header-right">

          <span className="menu-language">
            EN <span>/</span> AR
          </span>

        </div>

      </header>

      {/* MENU INTRODUCTION */}

      <section className="menu-intro">

        <span className="menu-eyebrow">
          DISCOVER OUR FLAVORS
        </span>

        <h1>
          Our <span>Menu</span>
        </h1>

        <p>
          Explore our selection of signature flavors,
          prepared with passion.
        </p>

      </section>

      {/* SEARCH */}

      <section className="menu-controls">

        <div className="menu-search">

          <span>⌕</span>

          <input
            type="search"
            placeholder="Search your favorite food..."
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            aria-label="Search products"
          />

        </div>

      </section>

      {/* CATEGORY NAVIGATION */}

      <nav
        className="menu-categories"
        style={{display:"flex",flexWrap:"wrap",gap:"8px"}}
        aria-label="Product categories"
      >

        {categories.map((category) => (

          <button
            key={category.id}
            type="button"
            className={
              selectedCategory === category.name
                ? "category-button active"
                : "category-button"
            }
            onClick={() =>
              setSelectedCategory(category.name)
            }
          >
            {category.name}
          </button>

        ))}

      </nav>

      {/* PRODUCT SECTION */}

      <section className="products-section">

        <div className="products-heading">

          <div>

            <span className="menu-eyebrow">
              OUR SELECTION
            </span>

            <h2>
              Explore <span>Our Food</span>
            </h2>

          </div>

          {!loading && !error && (

            <span className="products-count">
              {filteredProducts.length} PRODUCTS
            </span>

          )}

        </div>

        {/* LOADING */}

        {loading && (

          <div className="menu-message">

            <div className="menu-loader" />

            <p>Preparing our menu...</p>

          </div>

        )}

        {/* ERROR */}

        {error && (

          <div className="menu-message menu-error">

            <p>{error}</p>

            <button
              type="button"
              onClick={() => window.location.reload()}
            >
              Try Again
            </button>

          </div>

        )}

        {/* EMPTY RESULTS */}

        {!loading &&
          !error &&
          filteredProducts.length === 0 && (

            <div className="menu-message">
              No products found.
            </div>

          )}

        {/* PRODUCT GRID */}

        {!loading && !error && (

          <div className="products-grid">

            {filteredProducts.map((product) => {

              const image = getPrimaryImage(product);

              return (

                <article
                  key={product.id}
                  className="product-card"
                  onClick={() =>
                    setSelectedProduct(product)
                  }
                >

                  {/* PRODUCT IMAGE */}

                  <div className="product-image-container">

                    {image ? (

                      <img
                        src={getProductImageUrl(image.url)}
                        alt={displayName(product)}
                        className="product-image"
                      />

                    ) : (

                      <div className="product-image-placeholder">

                        <span>♛</span>

                        <p>Karam El Sheikh</p>

                      </div>

                    )}

                    <span className="product-category-label">
                      {product.category.name}
                    </span>

                  </div>

                  {/* PRODUCT INFORMATION */}

                  <div className="product-information">

                    <h3>
                      {displayName(product)}
                    </h3>

                    <p className="product-description">

                      {product.description ||
                        "Discover the taste of Karam El Sheikh."}

                    </p>

                    <div className="product-card-bottom">

                      <span className="product-price">

                        {product.price}

                        <small>
                          {" "}{product.currency}
                        </small>

                      </span>

                      <button
                        type="button"
                        className="product-view-button"
                        aria-haspopup="dialog"
                        aria-label={`View ${displayName(product)}`}
                        onClick={(event) => {
                          event.stopPropagation();
                          setSelectedProduct(product);
                        }}
                      >
                        →
                      </button>

                    </div>

                  </div>

                </article>

              );
            })}

          </div>

        )}

      </section>

      {/* PRODUCT DETAILS MODAL */}

      <style>{detailStyles}</style>

      {selectedProduct && (

        <ProductDetails
          product={selectedProduct}
          title={displayName(selectedProduct)}
          onDismiss={() => setSelectedProduct(null)}
        />

      )}

      {/* FOOTER */}

      <footer className="menu-footer">

        <span>كرم الشيخ</span>

        <span>
          QUALITY IN EVERY BITE · MADE WITH PASSION
        </span>

      </footer>

    </main>
  );
}

// ==========================================
// 10. PRODUCT DETAILS MODAL COMPONENT
// ==========================================

function ProductDetails({
  product,
  title,
  onDismiss,
}: {
  product: Product;
  title: string;
  onDismiss: () => void;
}) {

  const ref = useRef<HTMLDialogElement>(null);

  const closing = useRef(false);

  const [index, setIndex] = useState(0);

  const [failed, setFailed] = useState<number[]>([]);

  // ========================================
  // 11. PRODUCT IMAGE GALLERY
  // ========================================

  const photos = [...product.images]
    .filter((photo) => photo.url)
    .sort(
      (a, b) =>
        Number(!!b.is_primary) -
        Number(!!a.is_primary)
    );

  const photo = photos[index];

  // ========================================
  // 12. PRODUCT INGREDIENTS
  // ========================================

  const raw: unknown =
    "ingredients" in product
      ? product.ingredients
      : null;

  const ingredients = Array.isArray(raw)
    ? raw
        .filter((item) => typeof item === "string")
        .join(", ")
    : typeof raw === "string"
      ? raw.trim()
      : "";

  // ========================================
  // 13. OPEN MODAL AND LOCK BACKGROUND
  // ========================================

  useEffect(() => {

    const dialog = ref.current!;

    const oldOverflow = document.body.style.overflow;

    const opener = document.activeElement;

    dialog.showModal();

    document.body.style.overflow = "hidden";

    return () => {

      dialog.close();

      document.body.style.overflow = oldOverflow;

      if (opener instanceof HTMLElement) {
        opener.focus({
          preventScroll: true,
        });
      }

    };

  }, []);

  // ========================================
  // 14. CLOSE MODAL ANIMATION
  // ========================================

  function dismiss() {

    if (closing.current) return;

    closing.current = true;

    const dialog = ref.current;

    if (
      !dialog?.animate ||
      window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
    ) {
      onDismiss();
      return;
    }

    const exit = dialog.animate(
      [
        {
          opacity: 1,
        },
        {
          opacity: 0,
          transform: "translateY(10px) scale(.98)",
        },
      ],
      {
        duration: 150,
        easing: "ease-in",
        fill: "forwards",
      }
    );

    exit.finished.then(onDismiss, onDismiss);
  }

  // ========================================
  // 15. CHANGE PRODUCT IMAGE
  // ========================================

  function move(delta: number) {

    if (photos.length > 1) {

      setIndex(
        (i) =>
          (i + delta + photos.length) %
          photos.length
      );

    }
  }

  // ========================================
  // 16. RENDER PRODUCT DETAILS
  // ========================================

  return (

    <dialog
      ref={ref}
      className="kas-details"
      aria-labelledby="kas-title"

      onCancel={(event) => {
        event.preventDefault();
        dismiss();
      }}

      onClick={(event) => {
        if (event.target === event.currentTarget) {
          dismiss();
        }
      }}

      onKeyDown={(event) => {

        if (event.key === "ArrowLeft") {
          move(-1);
        }

        if (event.key === "ArrowRight") {
          move(1);
        }

      }}
    >

      <div className="kas-panel">

        {/* CLOSE BUTTON */}

        <button
          type="button"
          className="kas-close"
          aria-label="Close details"
          onClick={dismiss}
        >
          ×
        </button>

        {/* PRODUCT PHOTO */}

        <div className="kas-photo">

          {photo && !failed.includes(index) ? (

            <img
              key={photo.url}
              src={getProductImageUrl(photo.url)}
              alt={title}
              onError={() =>
                setFailed((old) => [...old, index])
              }
            />

          ) : (

            <span aria-label="Photo unavailable">
              ♛
            </span>

          )}

          {/* IMAGE GALLERY NAVIGATION */}

          {photos.length > 1 && (

            <div className="kas-gallery">

              <button
                type="button"
                onClick={() => move(-1)}
                aria-label="Previous photo"
              >
                ‹
              </button>

              <span aria-live="polite">
                {index + 1} / {photos.length}
              </span>

              <button
                type="button"
                onClick={() => move(1)}
                aria-label="Next photo"
              >
                ›
              </button>

            </div>

          )}

        </div>

        {/* PRODUCT DETAILS */}

        <div className="kas-copy">

          <div className="kas-label">
            {product.category.name}
          </div>

          <h2 id="kas-title" dir="auto">
            {title}
          </h2>

          {product.description && (

            <p dir="auto">
              {product.description}
            </p>

          )}

          {/* INGREDIENTS */}

          {ingredients && (

            <div className="kas-ingredients">

              <h3 className="kas-label">
                Ingredients
              </h3>

              <p dir="auto">
                {ingredients}
              </p>

            </div>

          )}

          {/* PRICE AND AVAILABILITY */}

          <div className="kas-total">

            <strong>

              {product.price}{" "}

              <small>
                {product.currency}
              </small>

            </strong>

            <span>

              {product.is_available
                ? "Available"
                : "Currently unavailable"}

            </span>

          </div>

        </div>

      </div>

    </dialog>

  );
}

// ==========================================
// 17. PREMIUM MODAL DESIGN
// ==========================================

const detailStyles = `

.kas-details {
  position: fixed;
  inset: 0;
  margin: auto;
  padding: 0;

  width: min(850px, 94vw);
  max-width: 94vw;
  max-height: 92dvh;

  overflow: auto;
  overscroll-behavior: contain;

  border: 1px solid #ac804a;
  border-radius: 20px;

  background: #210d10;
  color: #fff6e8;

  box-shadow: 0 28px 100px #000a;

  color-scheme: dark;
}

/* BACKGROUND BLUR */

.kas-details::backdrop {
  background: #0d0305cc;
  backdrop-filter: blur(7px);
}

/* MODAL LAYOUT */

.kas-panel {
  position: relative;
  display: grid;
  grid-template-columns: 1.08fr 1fr;
}

/* BUTTONS */

.kas-details button {
  display: grid;
  place-items: center;

  cursor: pointer;

  width: 44px;
  height: 44px;

  color: #ffe1a3;
  background: #19080bec;

  border: 1px solid #cf9e6277;
  border-radius: 50%;

  font: 26px/1 Arial, sans-serif;
}

.kas-details button:hover {
  background: #572126;
}

.kas-details button:focus-visible {
  outline: 2px solid #ffd78b;
  outline-offset: 2px;
}

/* CLOSE BUTTON */

.kas-close {
  position: absolute;
  top: 12px;
  right: 12px;
  z-index: 2;
}

/* PRODUCT PHOTO */

.kas-photo {
  position: relative;

  align-self: center;

  display: grid;
  place-items: center;

  background: #190709;
  color: #e1b565;

  aspect-ratio: 1;
  font-size: 52px;
}

.kas-photo img {
  position: absolute;

  width: 100%;
  height: 100%;

  object-fit: contain;
}

/* IMAGE GALLERY */

.kas-gallery {
  position: absolute;
  bottom: 12px;

  display: flex;
  gap: 12px;
  align-items: center;

  border-radius: 30px;

  background: #17090be6;

  font: 14px Arial, sans-serif;
}

/* PRODUCT CONTENT */

.kas-copy {
  padding: 64px 32px 38px;

  align-self: center;

  min-width: 0;
  overflow-wrap: anywhere;
}

/* CATEGORY LABEL */

.kas-label {
  color: #e6ba76;

  text-transform: uppercase;

  font: bold 11px/1.5 Arial, sans-serif;
  letter-spacing: .17em;
}

/* PRODUCT NAME */

.kas-copy h2 {
  margin: 12px 0;

  color: #fff4df;

  font: 400 clamp(28px, 3.3vw, 40px)/1.15
    Georgia, serif;
}

/* PRODUCT DESCRIPTION */

.kas-copy p {
  margin: 8px 0;

  white-space: pre-line;

  color: #e0cbc0;

  font: 15px/1.65 Arial, sans-serif;
}

/* INGREDIENTS */

.kas-ingredients {
  margin-top: 22px;
}

/* PRICE */

.kas-total {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;

  justify-content: space-between;

  border-top: 1px solid #ac804a55;

  padding-top: 18px;
  margin-top: 26px;

  color: #efc67c;
}

.kas-total strong {
  font: bold 28px Georgia, serif;
}

.kas-total small,
.kas-total span {
  font: 13px Arial, sans-serif;
}

/* MOBILE RESPONSIVE */

@media (max-width: 720px) {

  .kas-panel {
    grid-template-columns: 1fr;
  }

  .kas-photo {
    width: 100%;
    max-height: 42dvh;
  }

  .kas-copy {
    padding: 24px;
  }

}

/* MODAL ENTRANCE ANIMATION */

@media (prefers-reduced-motion: no-preference) {

  .kas-details[open] {
    animation: kasEnter .28s ease-out;
  }

  @keyframes kasEnter {

    from {
      opacity: 0;
      transform: translateY(16px) scale(.97);
    }

    to {
      opacity: 1;
      transform: translateY(0) scale(1);
    }

  }

}

`;