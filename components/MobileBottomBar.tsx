import { Calendar, MessageCircle } from "lucide-react";
import { SITE } from "@/lib/site";

export default function MobileBottomBar() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-cream/95 px-4 py-3 backdrop-blur-md md:hidden">
      <div className="grid grid-cols-2 gap-2.5">
        <a
          href={SITE.bookingUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-brand py-3 text-xs font-semibold text-white"
        >
          <Calendar className="h-4 w-4" />
          Book
        </a>
        <a
          href={SITE.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 rounded-full border border-border bg-white py-3 text-xs font-semibold text-ink"
        >
          <MessageCircle className="h-4 w-4 text-brand" />
          WhatsApp
        </a>
      </div>
    </div>
  );
}
