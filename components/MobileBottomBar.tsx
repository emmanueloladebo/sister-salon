import Link from "next/link";
import { Calendar, MessageCircle, ShoppingBag } from "lucide-react";
import { SITE } from "@/lib/site";

export default function MobileBottomBar() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-cream/95 px-3 pb-[max(0.625rem,env(safe-area-inset-bottom))] pt-2.5 backdrop-blur-md md:hidden">
      <div className="grid grid-cols-3 gap-2">
        <Link
          href="/book"
          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-brand py-2.5 text-xs font-semibold text-white"
        >
          <Calendar className="h-3.5 w-3.5" />
          Book
        </Link>
        <a
          href={SITE.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-1.5 rounded-full border border-border bg-white py-2.5 text-xs font-semibold text-ink"
        >
          <MessageCircle className="h-3.5 w-3.5 text-brand" />
          WhatsApp
        </a>
        <Link
          href="/shop"
          className="inline-flex items-center justify-center gap-1.5 rounded-full border border-border bg-white py-2.5 text-xs font-semibold text-ink"
        >
          <ShoppingBag className="h-3.5 w-3.5 text-brand" />
          Shop
        </Link>
      </div>
    </div>
  );
}
