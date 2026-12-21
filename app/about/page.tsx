import type { Metadata } from "next";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { AboutPageView } from "@/components/AboutPageView";

export const metadata: Metadata = {
  title: "Methodology & About Under200g",
  description:
    "How Under200g tracks emerging Chinese micro-novelty products under 200g 2 to 4 months before Western ad spy tools.",
  alternates: {
    canonical: "/about/",
  },
  openGraph: {
    url: `${SITE_URL}/about/`,
    title: `Methodology & About Under200g | ${SITE_NAME}`,
    images: [{ url: "/images/og-cover.jpg", width: 1200, height: 630 }],
  },
};

export default function AboutPage() {
  return <AboutPageView />;
}
