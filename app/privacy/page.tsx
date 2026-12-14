import type { Metadata } from "next";
import { SITE_NAME } from "@/lib/site";
import { PrivacyPageView } from "@/components/LegalPageViews";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `How ${SITE_NAME} handles newsletter emails, basic analytics, and outbound affiliate redirects.`,
};

export default function PrivacyPage() {
  return <PrivacyPageView />;
}
