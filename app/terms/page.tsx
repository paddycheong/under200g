import type { Metadata } from "next";
import { SITE_NAME } from "@/lib/site";
import { TermsPageView } from "@/components/LegalPageViews";

export const metadata: Metadata = {
  title: "Terms of Use & No-Fulfillment Disclaimer",
  description: `Terms of Use, independent research disclaimer, and no-fulfillment boundaries for ${SITE_NAME}.`,
  alternates: {
    canonical: "/terms/",
  },
};

export default function TermsPage() {
  return <TermsPageView />;
}
