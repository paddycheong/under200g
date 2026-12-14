"use client";

declare global {
  interface Window {
    gtag?: (
      command: "event" | "config" | "js",
      targetOrName: string | Date,
      params?: Record<string, unknown>
    ) => void;
  }
}

export interface AffiliateClickPayload {
  slug: string;
  partner: string;
  sourcePage: string;
}

export function trackAffiliateClick({
  slug,
  partner,
  sourcePage,
}: AffiliateClickPayload): void {
  if (typeof window === "undefined") {
    return;
  }
  if (typeof window.gtag === "function") {
    window.gtag("event", "affiliate_click", {
      slug,
      partner,
      source_page: sourcePage,
      transport_type: "beacon",
    });
  }
}

export function trackNewsletterSignup(source: string): void {
  if (typeof window === "undefined") {
    return;
  }
  if (typeof window.gtag === "function") {
    window.gtag("event", "newsletter_subscribe", {
      source,
    });
  }
}
