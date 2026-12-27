"use client";

import { useEffect, useState } from "react";
import { SERVICES } from "@/lib/site";

export default function ServiceNav() {
  const [activeId, setActiveId] = useState<string>(SERVICES[0].id);

  useEffect(() => {
    const sections = SERVICES.map((s) => document.getElementById(s.id)).filter(
      Boolean
    ) as HTMLElement[];

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target?.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: 0.05 }
    );

    sections.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="sticky top-[57px] z-30 border-b border-border bg-cream/95 backdrop-blur-md sm:top-[61px]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <nav
          aria-label="Service categories"
          className="flex justify-start gap-2 overflow-x-auto py-3 sm:justify-center [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {SERVICES.map((service) => {
            const isActive = activeId === service.id;
            return (
              <a
                key={service.id}
                href={`#${service.id}`}
                onClick={() => setActiveId(service.id)}
                className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition sm:text-sm ${
                  isActive
                    ? "bg-brand text-white"
                    : "border border-border bg-white text-ink-soft hover:border-brand hover:text-brand"
                }`}
              >
                {service.name}
              </a>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
