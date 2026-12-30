"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  CalendarDays,
  Coffee,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Mail,
  MessageSquare,
  Package,
  Scissors,
  Settings,
  ShoppingBag,
  Tag,
  Users,
  X,
} from "lucide-react";
import type { AdminTab } from "./types";

type NavItem = {
  id: AdminTab;
  label: string;
  icon: typeof LayoutDashboard;
};

const NAV_GROUPS: Array<{ title: string; items: NavItem[] }> = [
  {
    title: "Overview",
    items: [
      { id: "Overview", label: "Dashboard", icon: LayoutDashboard },
      { id: "Bookings", label: "Bookings", icon: CalendarDays },
      { id: "Payments", label: "Payments", icon: CreditCard },
    ],
  },
  {
    title: "Salon",
    items: [
      { id: "Services", label: "Services", icon: Scissors },
      { id: "Staff", label: "Staff & Hours", icon: Users },
      { id: "Discounts", label: "Discounts", icon: Tag },
    ],
  },
  {
    title: "Store & Café",
    items: [
      { id: "Shop", label: "Shop Products", icon: ShoppingBag },
      { id: "Orders", label: "Orders", icon: Package },
      { id: "TSS Café", label: "TSS Café", icon: Coffee },
    ],
  },
  {
    title: "People & Setup",
    items: [
      { id: "Messages", label: "Messages", icon: MessageSquare },
      { id: "Newsletter", label: "Newsletter", icon: Mail },
      { id: "Settings", label: "Settings", icon: Settings },
    ],
  },
];

export function AdminSidebar({
  tab,
  badges,
  email,
  onSelect,
  onLogout,
  onCloseMobile,
}: {
  tab: AdminTab;
  badges: Partial<Record<AdminTab, number>>;
  email?: string;
  onSelect: (next: AdminTab) => void;
  onLogout: () => void;
  onCloseMobile?: () => void;
}) {
  return (
    <div className="flex h-full flex-col bg-white">
      {/* Brand */}
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-brand">
            The Salon Sisters NG
          </p>
          <p className="mt-0.5 font-serif text-xl font-bold leading-tight text-ink">
            Admin
          </p>
        </div>
        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border text-ink-soft hover:border-brand hover:text-ink"
            aria-label="Close menu"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Navigation Groups */}
      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {NAV_GROUPS.map((group) => (
          <div key={group.title}>
            <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-soft">
              {group.title}
            </p>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                const count = badges[item.id] || 0;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => onSelect(item.id)}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-[13.5px] font-medium transition-colors ${
                        active
                          ? "bg-brand text-white"
                          : "text-ink hover:bg-cream-alt"
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            active ? "text-white" : "text-brand"
                          }`}
                        />
                        <span>{item.label}</span>
                      </span>
                      {count > 0 && (
                        <span
                          className={`min-w-[20px] rounded-full px-1.5 py-0.5 text-center text-[10px] font-semibold ${
                            active
                              ? "bg-white text-brand"
                              : "bg-cream-alt text-brand"
                          }`}
                        >
                          {count}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Footer / Account */}
      <div className="space-y-2.5 border-t border-border p-4">
        {email && (
          <p className="truncate px-1 text-[11px] font-medium text-ink-soft">
            {email}
          </p>
        )}
        <Link
          href="/book"
          target="_blank"
          className="flex w-full items-center justify-between rounded-xl border border-border bg-cream px-3 py-2 text-xs font-semibold text-ink hover:border-brand"
        >
          <span>Open booking page</span>
          <ArrowUpRight className="h-3.5 w-3.5 text-brand" />
        </Link>
        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center justify-center gap-2 rounded-full border border-border bg-white px-4 py-2 text-xs font-semibold text-brand hover:bg-cream-alt"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign out
        </button>
      </div>
    </div>
  );
}
