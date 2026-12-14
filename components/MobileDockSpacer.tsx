"use client";

import { usePathname } from "next/navigation";

export function MobileDockSpacer() {
  const pathname = usePathname();

  if (!pathname?.startsWith("/drops/")) {
    return null;
  }

  return (
    <div
      className="box-content h-20 pb-[env(safe-area-inset-bottom)] lg:hidden"
      aria-hidden="true"
    />
  );
}
