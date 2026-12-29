import { useEffect, useState } from "react";

const slides = [
  {
    image: "/products/hero-image.jpg",
    subtitle: "NEW COLLECTION",
    title: "Discover Your Own Style",
    description:
      "Explore the latest fashion trends. Find your perfect style with StyleNest.",
    category: "All"
  },
  {
    image: "/products/hero-image02.jpg",
    subtitle: "WOMEN'S COLLECTION",
    title: "Elegance in Every Look",
    description:
      "Discover beautiful outfits designed to complement your everyday style.",
    category: "Women"
  },
  {
    image: "/products/hero-image03.jpg",
    subtitle: "MEN'S COLLECTION",
    title: "Redefine Your Style",
    description:
      "Explore modern essentials and timeless fashion for every occasion.",
    category: "Men"
  }
];

function Hero({ onShopClick }) {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((previous) =>
        (previous + 1) % slides.length
      );
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const nextSlide = () => {
    setCurrentSlide((previous) =>
      (previous + 1) % slides.length
    );
  };

  const previousSlide = () => {
    setCurrentSlide((previous) =>
      (previous - 1 + slides.length) % slides.length
    );
  };

  return (
    <section className="hero hero-slider">

      {slides.map((slide, index) => (
        <div
          key={index}
          className={`hero-slide ${
            index === currentSlide ? "active" : ""
          }`}
          style={{
            backgroundImage: `
              linear-gradient(
                90deg,
                rgba(0, 0, 0, 0.58),
                rgba(0, 0, 0, 0.05)
              ),
              url("${slide.image}")
            `
          }}
        />
      ))}

      <div className="hero-content">
        <p className="hero-subtitle">
          {slides[currentSlide].subtitle}
        </p>

        <h1>{slides[currentSlide].title}</h1>

        <p className="hero-description">
          {slides[currentSlide].description}
        </p>

        <button
          type="button"
          className="hero-shop-btn"
          onClick={() => onShopClick(slides[currentSlide].category)}
        >
          Shop Now →
        </button>
      </div>

      <button
        className="hero-prev"
        onClick={previousSlide}
        aria-label="Previous slide"
      >
        ❮
      </button>

      <button
        className="hero-next"
        onClick={nextSlide}
        aria-label="Next slide"
      >
        ❯
      </button>

      <div className="hero-dots">
        {slides.map((_, index) => (
          <button
            key={index}
            className={index === currentSlide ? "active" : ""}
            onClick={() => setCurrentSlide(index)}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>

    </section>
  );
}

export default Hero;