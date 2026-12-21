import type { Metadata } from "next";
import { SITE_NAME } from "@/lib/site";
import { DisclosurePageView } from "@/components/LegalPageViews";

export const metadata: Metadata = {
  title: "FTC Affiliate Disclosure",
  description: `Full FTC affiliate disclosure and monetization transparency statement for ${SITE_NAME}.`,
  alternates: {
    canonical: "/disclosure/",
  },
};

export default function DisclosurePage() {
  return <DisclosurePageView />;
}
