import { Star, MessageSquareHeart } from "lucide-react";
import type { Review } from "@/types/database";

interface TestimonialsSectionProps {
  reviews: Review[];
}

export function TestimonialsSection({ reviews }: TestimonialsSectionProps) {
  return (
    <section
      id="ulasan"
      className="py-16 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8"
    >
      <div className="text-center max-w-lg mx-auto mb-10">
        <span className="text-[10px] font-bold uppercase tracking-widest text-brand-red">
          Testimoni
        </span>
        <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-brand-dark mt-1">
          Kata <span className="text-brand-red">Mereka.</span>
        </h2>
        <p className="text-xs sm:text-sm text-brand-gray mt-1.5">
          Cerita jujur dari pelanggan yang sudah merasakan nikmatnya Special Pangsit.
        </p>
      </div>

      {reviews.length === 0 ? (
        <div className="rounded-3xl bg-white border border-brand-sunflower/40 p-8 text-center max-w-lg mx-auto shadow-card">
          <div className="w-11 h-11 rounded-full bg-brand-lightRed text-brand-red flex items-center justify-center mx-auto mb-3">
            <MessageSquareHeart className="w-5 h-5" />
          </div>
          <p className="font-display font-bold text-sm text-brand-dark">
            Belum ada ulasan yang ditampilkan
          </p>
          <p className="text-xs text-brand-gray mt-1">
            Jadilah yang pertama membagikan pengalamanmu lewat formulir ulasan di bawah!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {reviews.map((review) => {
            const initials = review.customer_name
              .split(/\s+/)
              .filter(Boolean)
              .slice(0, 2)
              .map((w) => w[0]?.toUpperCase() || "")
              .join("");

            return (
              <article
                key={review.id}
                className="bg-white rounded-2xl p-6 border border-brand-sunflower/40 shadow-card flex flex-col justify-between"
              >
                <div>
                  {review.rating !== null && (
                    <div
                      className="flex items-center gap-1 text-brand-spritz mb-3"
                      aria-label={`Rating ${review.rating} dari 5`}
                    >
                      {Array.from({ length: review.rating }).map((_, idx) => (
                        <Star
                          key={idx}
                          className="w-4 h-4 fill-brand-sunflower"
                        />
                      ))}
                    </div>
                  )}
                  <p className="text-xs sm:text-sm text-brand-gray leading-relaxed">
                    &ldquo;{review.message}&rdquo;
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3 mt-5 pt-4 border-t border-brand-sunflower/25">
                  <div className="flex items-center gap-3">
                    <span className="w-9 h-9 rounded-full bg-brand-lightRed text-brand-red font-display font-bold text-xs flex items-center justify-center ring-1 ring-brand-sunflower/50 shrink-0">
                      {initials || "SP"}
                    </span>
                    <div>
                      <h3 className="font-display font-bold text-xs text-brand-dark">
                        {review.customer_name}
                      </h3>
                      <p className="text-[11px] text-brand-gray">
                        {review.customer_label}
                      </p>
                    </div>
                  </div>
                  {review.outlet?.name && (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-brand-cream text-brand-dark border border-brand-sunflower/40">
                      {review.outlet.name}
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
