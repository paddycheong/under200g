import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { resolveAffiliateTarget } from "@/data/affiliates";
import { formatUsd, getAllDrops, getDropBySlug } from "@/lib/drops";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { DropTeardownView } from "@/components/DropTeardownView";

interface DropPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getAllDrops().map((drop) => ({ slug: drop.slug }));
}

export async function generateMetadata({
  params,
}: DropPageProps): Promise<Metadata> {
  const { slug } = await params;
  const drop = getDropBySlug(slug);

  if (!drop) {
    return { title: "Drop Not Found" };
  }

  const title = `Drop #${drop.id}: ${drop.title}`;
  const description = `${drop.specs.weightGrams}g · Est. Landed ${formatUsd(
    drop.specs.estLandedCostUsd
  )} · Est. Bundle Margin ${formatUsd(drop.specs.estGrossMarginUsd)}. ${
    drop.shortSummary
  }`;

  const canonicalPath = `/drops/${drop.slug}/`;
  const canonicalUrl = `${SITE_URL}${canonicalPath}`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalPath,
    },
    keywords: [
      drop.title,
      drop.category,
      ...drop.highlights,
      `${drop.specs.weightGrams}g dropshipping product`,
      "under 200g sourcing",
      "micro-novelty teardown",
    ],
    openGraph: {
      title: `${title} | ${SITE_NAME}`,
      description,
      url: canonicalUrl,
      type: "article",
      publishedTime: drop.publishedAt,
      section: drop.category,
      tags: [drop.category, ...drop.highlights],
      images: [{ url: drop.imageUrl, alt: drop.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${SITE_NAME}`,
      description,
      images: [drop.imageUrl],
    },
  };
}

export default async function DropTeardownPage({ params }: DropPageProps) {
  const { slug } = await params;
  const drop = getDropBySlug(slug);

  if (!drop) {
    notFound();
  }

  const relatedDrops = getAllDrops()
    .filter((item) => item.id !== drop.id)
    .slice(0, 3);

  const cjTarget = resolveAffiliateTarget(drop.affiliateSlugs.cj);
  const aeTarget = drop.affiliateSlugs.aliexpress
    ? resolveAffiliateTarget(drop.affiliateSlugs.aliexpress)
    : null;

  const canonicalUrl = `${SITE_URL}/drops/${drop.slug}/`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: SITE_NAME,
            item: `${SITE_URL}/`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: drop.category,
            item: `${SITE_URL}/`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: `Drop #${drop.id}: ${drop.title}`,
            item: canonicalUrl,
          },
        ],
      },
      {
        "@type": "Article",
        headline: `Drop #${drop.id}: ${drop.title}`,
        description: `${drop.specs.weightGrams}g · Est. Landed ${formatUsd(
          drop.specs.estLandedCostUsd
        )} · Est. Bundle Margin ${formatUsd(drop.specs.estGrossMarginUsd)}. ${
          drop.shortSummary
        }`,
        image: [`${SITE_URL}${drop.imageUrl}`],
        datePublished: drop.publishedAt,
        dateModified: drop.publishedAt,
        articleSection: drop.category,
        keywords: [drop.category, ...drop.highlights, "under 200g sourcing"].join(
          ", "
        ),
        author: {
          "@type": "Organization",
          name: SITE_NAME,
          url: `${SITE_URL}/`,
        },
        publisher: {
          "@type": "Organization",
          name: SITE_NAME,
          url: `${SITE_URL}/`,
          logo: {
            "@type": "ImageObject",
            url: `${SITE_URL}/icon.svg`,
          },
        },
        mainEntityOfPage: {
          "@type": "WebPage",
          "@id": canonicalUrl,
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <DropTeardownView
        drop={drop}
        relatedDrops={relatedDrops}
        cjMatchType={cjTarget?.matchType ?? "sourcing_portal"}
        aeMatchType={aeTarget?.matchType ?? "search_fallback"}
      />
    </>
  );
}
