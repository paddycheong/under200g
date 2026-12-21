import type { Metadata } from "next";
import { getAllDrops } from "@/lib/drops";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE, SITE_URL } from "@/lib/site";
import { HomePageView } from "@/components/HomePageView";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
  openGraph: {
    url: `${SITE_URL}/`,
    images: [
      {
        url: "/images/og-cover.jpg",
        width: 1200,
        height: 630,
        alt: `${SITE_NAME} — ${SITE_TAGLINE}`,
      },
    ],
  },
};

export default function HomePage() {
  const drops = getAllDrops();

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: SITE_NAME,
        alternateName: `${SITE_NAME} — ${SITE_TAGLINE}`,
        url: `${SITE_URL}/`,
        description: SITE_DESCRIPTION,
        inLanguage: ["en", "es", "zh-CN"],
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        logo: `${SITE_URL}/icon.svg`,
      },
      {
        "@type": "ItemList",
        "@id": `${SITE_URL}/#drops`,
        name: "Under200g Curated Micro-Novelty Teardowns",
        numberOfItems: drops.length,
        itemListElement: drops.map((drop, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: `Drop #${drop.id}: ${drop.title}`,
          url: `${SITE_URL}/drops/${drop.slug}/`,
          image: `${SITE_URL}${drop.imageUrl}`,
        })),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <HomePageView drops={drops} />
    </>
  );
}
