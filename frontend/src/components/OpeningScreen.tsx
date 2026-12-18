
import Link from "next/link";

export default function OpeningScreen() {
  return (
    <main className="opening-screen">
      {/* Background decoration */}
      <div className="opening-glow opening-glow-left" />
      <div className="opening-glow opening-glow-right" />

      {/* Header */}
      <header className="opening-header">
        <Link href="/" className="brand-logo">
          <span className="brand-symbol">♛</span>
          <span className="brand-arabic">كرم الشيخ</span>
          <span className="brand-english">KARAM EL SHEIKH</span>
        </Link>

        <div className="opening-language">
          <span className="language-active">EN</span>
          <span className="language-divider">/</span>
          <span>AR</span>
        </div>
      </header>

      {/* Main hero */}
      <section className="opening-hero">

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

          <Link href="/menu" className="enter-menu-button">
            <span>ENTER MENU</span>
            <span className="button-arrow">→</span>
          </Link>

          <div className="hero-footer">
            <span>QUALITY IN EVERY BITE</span>
            <span className="footer-line" />
            <span>MADE WITH PASSION</span>
          </div>
        </div>

        {/* Animated burger illustration */}
        <div className="hero-visual">
          <div className="burger-orbit orbit-one" />
          <div className="burger-orbit orbit-two" />

          <span className="floating-ingredient ingredient-one">
            ✦
          </span>

          <span className="floating-ingredient ingredient-two">
            ✧
          </span>

          <span className="floating-ingredient ingredient-three">
            ✦
          </span>

          <div className="burger-scene">
            <div className="burger-object">

              <div className="burger-top">
                <span className="sesame sesame-one" />
                <span className="sesame sesame-two" />
                <span className="sesame sesame-three" />
                <span className="sesame sesame-four" />
                <span className="sesame sesame-five" />
                <span className="sesame sesame-six" />
              </div>

              <div className="burger-lettuce" />

              <div className="burger-cheese" />

              <div className="burger-patty" />

              <div className="burger-lettuce bottom-lettuce" />

              <div className="burger-bottom" />

            </div>
          </div>

          <div className="burger-shadow" />

          <div className="hero-food-label">
            <span className="food-label-dot" />
            SIGNATURE FLAVORS
          </div>
        </div>

      </section>

      {/* Bottom decoration */}
      <footer className="opening-bottom">
        <span>كرم الشيخ</span>
        <span>AN EXPERIENCE OF FLAVOR</span>
        <span>EST. WITH PASSION</span>
      </footer>

    </main>
  );
}
