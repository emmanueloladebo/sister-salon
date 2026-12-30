"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

export default function SiteChrome({
  header,
  footer,
  mobileBar,
  children,
}: {
  header: ReactNode;
  footer: ReactNode;
  mobileBar: ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");

  if (isAdmin) {
    return <div className="min-h-screen bg-cream">{children}</div>;
  }

  return (
    <div className="min-h-screen pb-20 md:pb-0">
      {header}
      <main>{children}</main>
      {footer}
      {mobileBar}
    </div>
  );
}
