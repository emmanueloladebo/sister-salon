"use client";

import { useState } from "react";
import Image from "next/image";
import { GALLERY_ITEMS, SITE, type GalleryItem } from "@/lib/site";

const CATEGORIES: Array<"All" | GalleryItem["category"]> = [
  "All",
  "Braids",
  "Installs",
  "Wigs",
  "Ponytails",
  "Café",
];

export default function GalleryGrid() {
  const [active, setActive] = useState<"All" | GalleryItem["category"]>("All");

  const filtered =
    active === "All"
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.category === active);

  return (
    <>
      {/* Centered Sticky Filter Bar */}
      <div className="sticky top-[57px] z-30 border-b border-border bg-cream/95 backdrop-blur-md sm:top-[61px]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex justify-start gap-2 overflow-x-auto py-3 sm:justify-center [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {CATEGORIES.map((category) => {
              const isActive = active === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActive(category)}
                  className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition sm:text-sm ${
                    isActive
                      ? "bg-brand text-white"
                      : "border border-border bg-white text-ink-soft hover:border-brand hover:text-brand"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Spacious Framed Gallery Grid */}
      <div className="bg-cream-alt py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => (
              <a
                key={item.src}
                href={SITE.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group overflow-hidden rounded-3xl border border-border bg-white p-2.5 transition duration-300 hover:-translate-y-0.5 hover:border-brand/50"
              >
                <div className="overflow-hidden rounded-2xl bg-cream-alt">
                  <Image
                    src={item.src}
                    alt={item.alt}
                    width={640}
                    height={760}
                    className="aspect-[4/5] w-full object-cover object-center transition duration-500 ease-out group-hover:scale-105"
                  />
                </div>
                <div className="flex items-center justify-between px-2.5 pb-2 pt-3.5">
                  <p className="font-serif text-lg font-bold text-ink">
                    {item.label}
                  </p>
                  <span className="text-xs font-medium text-brand">
                    {item.category}
                  </span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
