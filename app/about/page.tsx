import type { Metadata } from "next";
import { AboutPageView } from "@/components/AboutPageView";

export const metadata: Metadata = {
  title: "Methodology & About Under200g",
  description:
    "How Under200g tracks emerging Chinese micro-novelty products under 200g 2 to 4 months before Western ad spy tools.",
};

export default function AboutPage() {
  return <AboutPageView />;
}
