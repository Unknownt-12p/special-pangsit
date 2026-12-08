import type { Announcement } from "@/types/database";

interface AnnouncementTickerProps {
  announcements: Announcement[];
}

export function AnnouncementTicker({ announcements }: AnnouncementTickerProps) {
  if (announcements.length === 0) return null;

  return (
    <div
      aria-label="Informasi Promo & Jam Operasional"
      className="bg-gradient-to-r from-brand-darkRed via-brand-red to-brand-darkRed text-brand-cream py-3 overflow-hidden border-y border-brand-sunflower/40"
    >
      <div className="animate-marquee flex items-center gap-8 text-[11px] font-bold tracking-widest uppercase">
        {[0, 1].map((dupIdx) => (
          <div
            key={dupIdx}
            aria-hidden={dupIdx === 1}
            className="flex items-center gap-8 shrink-0"
          >
            {announcements.map((item) => (
              <span key={`${dupIdx}-${item.id}`} className="whitespace-nowrap">
                <span className="text-brand-sunflower mr-1.5">•</span>
                {item.message}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
