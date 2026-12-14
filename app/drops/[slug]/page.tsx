import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { resolveAffiliateTarget } from "@/data/affiliates";
import { formatUsd, getAllDrops, getDropBySlug } from "@/lib/drops";
import { SITE_NAME } from "@/lib/site";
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

  return {
    title,
    description,
    openGraph: {
      title: `${title} | ${SITE_NAME}`,
      description,
      type: "article",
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

  return (
    <DropTeardownView
      drop={drop}
      relatedDrops={relatedDrops}
      cjMatchType={cjTarget?.matchType ?? "sourcing_portal"}
      aeMatchType={aeTarget?.matchType ?? "search_fallback"}
    />
  );
}
