"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { GalleryItem } from "@/types/database";

interface GalleryCarouselProps {
  items: GalleryItem[];
}

export function GalleryCarousel({ items }: GalleryCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);

  if (items.length === 0) {
    return (
      <section
        id="galeri"
        className="py-16 bg-white border-y border-brand-sunflower/35"
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-brand-dark">
            Galeri <span className="text-brand-red">Kami.</span>
          </h2>
          <p className="text-xs sm:text-sm text-brand-gray mt-2">
            Belum ada foto galeri yang dipublikasikan.
          </p>
        </div>
      </section>
    );
  }

  const safeIndex = currentIndex % items.length;
  const currentSlide = items[safeIndex];

  function goPrev() {
    setCurrentIndex((prev) => (prev - 1 + items.length) % items.length);
  }

  function goNext() {
    setCurrentIndex((prev) => (prev + 1) % items.length);
  }

  return (
    <section
      id="galeri"
      className="py-16 bg-white border-y border-brand-sunflower/35"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-lg mx-auto mb-10">
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-brand-dark">
            Galeri <span className="text-brand-red">Kami.</span>
          </h2>
          <p className="text-xs sm:text-sm text-brand-gray mt-1.5">
            Suasana hangat dapur outlet dan kebersamaan pelanggan Special Pangsit.
          </p>
        </div>

        <div
          tabIndex={0}
          role="region"
          aria-roledescription="carousel"
          aria-label="Galeri foto Special Pangsit"
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") goPrev();
            if (e.key === "ArrowRight") goNext();
          }}
          onTouchStart={(e) => {
            touchStartX.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            if (touchStartX.current === null) return;
            const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
            const diff = touchStartX.current - endX;
            if (Math.abs(diff) > 40) {
              if (diff > 0) goNext();
              else goPrev();
            }
            touchStartX.current = null;
          }}
          className="relative rounded-3xl overflow-hidden shadow-xl bg-brand-dark aspect-[16/10] sm:aspect-video max-h-[480px] ring-1 ring-brand-sunflower/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-red"
        >
          <Image
            src={currentSlide.image_path}
            alt={currentSlide.image_alt || currentSlide.title}
            fill
            sizes="(max-width: 1024px) 100vw, 960px"
            className="object-cover transition duration-500"
          />

          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-brand-dark/85 via-brand-dark/40 to-transparent p-6 text-brand-cream flex items-end justify-between gap-4">
            <div>
              {currentSlide.tag && (
                <span className="text-[10px] font-bold uppercase tracking-wider bg-brand-red border border-brand-sunflower/45 px-2.5 py-0.5 rounded-full">
                  {currentSlide.tag}
                </span>
              )}
              <h3 className="font-display font-bold text-lg sm:text-xl mt-1.5">
                {currentSlide.title}
              </h3>
              {currentSlide.caption && (
                <p className="text-xs text-brand-cream/85 mt-1">
                  {currentSlide.caption}
                </p>
              )}
            </div>
            <span className="text-xs font-semibold text-brand-sunflower shrink-0">
              {safeIndex + 1} / {items.length}
            </span>
          </div>

          {items.length > 1 && (
            <>
              <button
                type="button"
                onClick={goPrev}
                aria-label="Slide Sebelumnya"
                className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-brand-cream/95 hover:bg-brand-red text-brand-dark hover:text-brand-cream shadow-md flex items-center justify-center transition cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Slide Selanjutnya"
                className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-brand-cream/95 hover:bg-brand-red text-brand-dark hover:text-brand-cream shadow-md flex items-center justify-center transition cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
