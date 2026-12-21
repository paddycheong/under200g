import type { Metadata } from "next";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { StackPageView } from "@/components/StackPageView";

export const metadata: Metadata = {
  title: "Lean Dropshipping Sourcing Stack",
  description:
    "The exact fulfillment, validation, storefront, and automation stack built for testing lightweight Chinese micro-novelties under 200g.",
  alternates: {
    canonical: "/stack/",
  },
  openGraph: {
    url: `${SITE_URL}/stack/`,
    title: `Lean Dropshipping Sourcing Stack | ${SITE_NAME}`,
    images: [{ url: "/images/og-cover.jpg", width: 1200, height: 630 }],
  },
};

export default function SourcingStackPage() {
  return <StackPageView />;
}
