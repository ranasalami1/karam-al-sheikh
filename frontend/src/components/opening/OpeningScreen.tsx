
import Link from "next/link";
import OpeningAnimation from "./OpeningAnimation";
import HeroEffects from "./HeroEffects";
import InteractiveBurger from "./InteractiveBurger";

export default function OpeningScreen() {
  return (
    <OpeningAnimation>
    <main className="opening-screen">

      {/* Background decoration */}
      <div className="opening-glow opening-glow-left" />
      <div className="opening-glow opening-glow-right" />

      {/* Header */}
      <header className="opening-header">

        <Link href="/" className="brand-logo">
          <span className="brand-symbol">♛</span>

          <span className="brand-arabic">
            كرم الشيخ
          </span>

          <span className="brand-english">
            KARAM EL SHEIKH
          </span>
        </Link>

        <div className="opening-language">
          <span className="language-active">EN</span>
          <span className="language-divider">/</span>
          <span>AR</span>
        </div>

      </header>

      {/* Main Hero Section */}
      <section className="opening-hero">

        {/* LEFT SIDE - TEXT */}
        <div className="hero-content">

          <span className="hero-eyebrow">
            EST. FOR THE LOVE OF GREAT FOOD
          </span>

          <h1>
            A Taste of
            <br />
            <span>Something Special.</span>
          </h1>

          <p className="hero-description">
            Discover the flavors of Karam El Sheikh.
            Fresh ingredients, exceptional taste,
            and a dining experience worth remembering.
          </p>

          {/* Enter Menu */}
          <Link
            href="/menu"
            className="enter-menu-button"
          >
            <span>ENTER MENU</span>
            <span className="button-arrow">→</span>
          </Link>

          {/* Hero footer */}
          <div className="hero-footer">
            <span>QUALITY IN EVERY BITE</span>
            <span className="footer-line" />
            <span>MADE WITH PASSION</span>
          </div>

        </div>

        {/* RIGHT SIDE - 3D BURGER */}
        <div className="hero-visual">

          {/* Three.js particles */}
          <HeroEffects />

          {/* Decorative orbits */}
          <div className="burger-orbit orbit-one" />
          <div className="burger-orbit orbit-two" />

          {/* Floating decorations */}
          <span className="floating-ingredient ingredient-one">
            ✦
          </span>

          <span className="floating-ingredient ingredient-two">
            ✧
          </span>

          <span className="floating-ingredient ingredient-three">
            ✦
          </span>

          {/* Interactive burger */}
          <InteractiveBurger />

          {/* Burger shadow */}
          <div className="burger-shadow" />

          {/* Food label */}
          <div className="hero-food-label">
            <span className="food-label-dot" />
            SIGNATURE FLAVORS
          </div>

        </div>

      </section>

      {/* Bottom Footer */}
      <footer className="opening-bottom">

        <span>كرم الشيخ</span>

        <span>AN EXPERIENCE OF FLAVOR</span>

        <span>EST. WITH PASSION</span>

      </footer>

    </main>
    </OpeningAnimation>
  );
}

