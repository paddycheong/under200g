import { NextRequest, NextResponse } from "next/server";
import { isAuthorizedAdminRequest } from "@/lib/admin-guard";
import { getAdminDropsOverview } from "@/lib/admin-drops";
import {
  GLOBAL_AFFILIATE_KEYS,
  getAffiliateSummaryForSlug,
  removeAffiliateOverride,
  upsertAffiliateOverride,
  type AffiliateMatchType,
  type AffiliatePartner,
} from "@/data/affiliates";

export const dynamic = "force-dynamic";

const GLOBAL_PARTNER_MAP: Record<
  (typeof GLOBAL_AFFILIATE_KEYS)[number],
  { partner: AffiliatePartner; label: string }
> = {
  "cj-home": {
    partner: "CJdropshipping",
    label: "CJdropshipping 私人推广/寻源主页链接（全局兜底）",
  },
  "aliexpress-home": {
    partner: "AliExpress",
    label: "AliExpress 私人推广入口链接（全局兜底）",
  },
  shopify: {
    partner: "Shopify",
    label: "Shopify 私人推广链接",
  },
  dropship: {
    partner: "Dropship.io",
    label: "Dropship.io 私人推广链接",
  },
  autods: {
    partner: "AutoDS",
    label: "AutoDS 私人推广链接",
  },
  zendrop: {
    partner: "Zendrop",
    label: "Zendrop 私人推广链接",
  },
};

export async function GET(request: NextRequest) {
  if (!isAuthorizedAdminRequest(request)) {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
  }

  const overview = getAdminDropsOverview();
  const allDrops = [...overview.live, ...overview.scheduled, ...overview.drafts];

  const globals = GLOBAL_AFFILIATE_KEYS.map((slug) => ({
    ...getAffiliateSummaryForSlug(slug),
    slug,
    displayTitle: GLOBAL_PARTNER_MAP[slug].label,
  }));

  const perDrop = allDrops.map((rec) => {
    const cjSlug = rec.drop.affiliateSlugs.cj;
    const aeSlug = rec.drop.affiliateSlugs.aliexpress ?? `ae-${rec.drop.id}`;
    return {
      dropId: rec.drop.id,
      dropTitle: rec.drop.title,
      status: rec.status,
      cjSlug,
      aeSlug,
      cj: getAffiliateSummaryForSlug(cjSlug),
      aliexpress: getAffiliateSummaryForSlug(aeSlug),
    };
  });

  return NextResponse.json({ ok: true, globals, perDrop });
}

export async function POST(request: NextRequest) {
  if (!isAuthorizedAdminRequest(request)) {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = (await request.json()) as {
      slug?: string;
      url?: string;
      partner?: AffiliatePartner;
      label?: string;
      matchType?: AffiliateMatchType;
      reset?: boolean;
    };

    const slug = String(body.slug ?? "").trim();
    if (!slug || !/^[a-z0-9-]+$/i.test(slug)) {
      return NextResponse.json(
        { ok: false, error: "Invalid affiliate slug." },
        { status: 400 }
      );
    }

    if (body.reset) {
      removeAffiliateOverride(slug);
      return NextResponse.json({
        ok: true,
        summary: getAffiliateSummaryForSlug(slug),
      });
    }

    const url = String(body.url ?? "").trim();
    if (!url || !/^https?:\/\//i.test(url)) {
      return NextResponse.json(
        { ok: false, error: "Please enter a valid http:// or https:// affiliate URL." },
        { status: 400 }
      );
    }

    const existingSummary = getAffiliateSummaryForSlug(slug);
    const partner: AffiliatePartner =
      body.partner ??
      existingSummary?.partner ??
      (slug.startsWith("ae-") ? "AliExpress" : "CJdropshipping");

    const label =
      body.label?.trim() ||
      existingSummary?.label ||
      `${partner} — ${slug}`;

    const matchType: AffiliateMatchType =
      body.matchType ??
      (slug.startsWith("ae-")
        ? "similar_affiliate"
        : slug.startsWith("cj-")
        ? "direct_affiliate"
        : "sourcing_portal");

    upsertAffiliateOverride(slug, {
      url,
      partner,
      label,
      matchType,
    });

    return NextResponse.json({
      ok: true,
      summary: getAffiliateSummaryForSlug(slug),
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to save affiliate link.",
      },
      { status: 400 }
    );
  }
}
