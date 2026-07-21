import { useEffect, useState } from 'react';

const OVERLAY = 'linear-gradient(135deg, rgba(10,37,64,0.82) 0%, rgba(13,59,92,0.68) 60%, rgba(30,136,199,0.45) 100%)';

export default function Carousel({ slides, interval = 6000 }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setIndex((i) => (i + 1) % slides.length), interval);
    return () => clearInterval(timer);
  }, [slides.length, interval]);

  function prev() {
    setIndex((i) => (i - 1 + slides.length) % slides.length);
  }
  function next() {
    setIndex((i) => (i + 1) % slides.length);
  }

  const slide = slides[index];

  return (
    <section
      className="hero carousel"
      style={{
        backgroundImage: `${OVERLAY}, url(${slide.image})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <button className="carousel-arrow prev" aria-label="Previous slide" onClick={prev}>&#8249;</button>
      <button className="carousel-arrow next" aria-label="Next slide" onClick={next}>&#8250;</button>

      <div className="carousel-slide">{slide.content}</div>

      <div className="carousel-dots">
        {slides.map((_, i) => (
          <button
            key={i}
            className={`carousel-dot ${i === index ? 'active' : ''}`}
            aria-label={`Go to slide ${i + 1}`}
            onClick={() => setIndex(i)}
          />
        ))}
      </div>
    </section>
  );
}
