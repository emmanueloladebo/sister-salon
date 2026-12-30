"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

const HERO_SLIDES = [
  {
    src: "/images/braids-wavy.jpg",
    alt: "Cornrow braids into wavy lengths at The Salon Sisters NG",
  },
  {
    src: "/images/install-straight.jpg",
    alt: "Sleek straight hair install at The Salon Sisters NG",
  },
  {
    src: "/images/tss-cafe.jpg",
    alt: "Guest relaxing at TSS Café sit-out lounge",
  },
] as const;

export default function HeroBackgroundSlider() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <>
      {HERO_SLIDES.map((slide, idx) => (
        <Image
          key={slide.src}
          src={slide.src}
          alt={slide.alt}
          fill
          priority={idx === 0}
          sizes="100vw"
          className={`object-cover object-center transition-opacity duration-1000 ease-in-out ${
            idx === active ? "opacity-100" : "opacity-0"
          }`}
        />
      ))}

      {/* Slide indicators */}
      <div
        className="absolute bottom-5 right-5 z-20 flex items-center gap-2 sm:bottom-7 sm:right-7"
        aria-label="Hero background slides"
      >
        {HERO_SLIDES.map((slide, idx) => (
          <button
            key={slide.src}
            type="button"
            onClick={() => setActive(idx)}
            aria-label={`Show slide ${idx + 1}`}
            className={`h-2 rounded-full transition-all duration-300 ${
              idx === active
                ? "w-6 bg-cream"
                : "w-2 bg-cream/45 hover:bg-cream/75"
            }`}
          />
        ))}
      </div>
    </>
  );
}
