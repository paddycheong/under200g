"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronDown, Store, Wrench } from "lucide-react";
import type { AffiliateMatchType } from "@/data/affiliates";
import type { DropAffiliateSlugs } from "@/lib/types";
import { AffiliateLink } from "./AffiliateLink";
import { useLanguage } from "./LanguageProvider";

interface AffiliateActionBoxProps {
  dropId: string;
  slugs: DropAffiliateSlugs;
  sourcePage: string;
  cjMatchType?: AffiliateMatchType;
  aeMatchType?: AffiliateMatchType;
}

export function AffiliateActionBox({
  dropId,
  slugs,
  sourcePage,
  cjMatchType = "sourcing_portal",
  aeMatchType = "similar_affiliate",
}: AffiliateActionBoxProps) {
  const { t } = useLanguage();
  const [toolkitOpen, setToolkitOpen] = useState(false);
  const toolkitPanelId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const platformToolCount = 3 + (slugs.zendrop ? 1 : 0);

  const isCjDirect =
    cjMatchType === "direct_affiliate" || cjMatchType === "similar_affiliate";
  const isAeDirect =
    aeMatchType === "direct_affiliate" || aeMatchType === "similar_affiliate";

  useEffect(() => {
    if (!toolkitOpen) return;
    const raf = window.requestAnimationFrame(() => {
      panelRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    });
    return () => window.cancelAnimationFrame(raf);
  }, [toolkitOpen]);

  return (
    <div
      id="source-drop-box"
      className="rounded-2xl border border-hairline-strong bg-surface p-4 sm:p-5"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="font-display text-lg font-bold tracking-tight text-ink">
            {t.affiliateBox.headingPrefix} #{dropId}
          </h2>
          <p className="mt-1 text-pretty text-xs leading-relaxed text-ink-secondary">
            {t.affiliateBox.subtitle}
          </p>
        </div>
      </div>

      {/* Primary Monetized Affiliate Sourcing Actions */}
      <div className="mt-3 space-y-2">
        <AffiliateLink
          slug={slugs.cj}
          partner="CJdropshipping"
          sourcePage={sourcePage}
          className="group flex min-h-11 w-full items-center justify-between gap-3 rounded-xl bg-signal px-4 py-2.5 text-left text-white transition-colors hover:bg-signal-hover"
        >
          <div>
            <p className="text-sm font-semibold">
              {isCjDirect
                ? t.affiliateBox.cjDirectTitle
                : t.affiliateBox.cjPortalTitle}
            </p>
            <p className="mt-0.5 text-pretty text-xs text-white">
              {isCjDirect
                ? t.affiliateBox.cjDirectSub
                : t.affiliateBox.cjPortalSub}
            </p>
          </div>
          <ArrowUpRight className="h-4 w-4 shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </AffiliateLink>

        {slugs.aliexpress ? (
          <AffiliateLink
            slug={slugs.aliexpress}
            partner="AliExpress"
            sourcePage={sourcePage}
            className="group flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border border-hairline-strong bg-paper/70 px-4 py-2.5 text-left transition-colors hover:border-ink hover:bg-surface-tint"
          >
            <div>
              <p className="text-sm font-semibold text-ink">
                {isAeDirect
                  ? t.affiliateBox.aeSimilarTitle
                  : t.affiliateBox.aePortalTitle}
              </p>
              <p className="mt-0.5 text-pretty text-xs text-ink-secondary">
                {isAeDirect
                  ? t.affiliateBox.aeSimilarSub
                  : t.affiliateBox.aePortalSub}
              </p>
            </div>
            <ArrowUpRight className="h-4 w-4 shrink-0 text-ink-secondary transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" />
          </AffiliateLink>
        ) : null}
      </div>

      {/* Progressive Disclosure: Platform Tools */}
      <div className="mt-3 border-t border-hairline pt-2.5">
        <button
          type="button"
          onClick={() => setToolkitOpen((prev) => !prev)}
          aria-expanded={toolkitOpen}
          aria-controls={toolkitPanelId}
          className="flex min-h-11 w-full items-center justify-between gap-2 rounded-lg px-2 py-2 text-left text-xs font-semibold text-ink transition-colors hover:bg-surface-tint cursor-pointer"
        >
          <span className="inline-flex items-center gap-2">
            <Wrench className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
            <span>
              {t.affiliateBox.toolkitToggle} ({platformToolCount}{" "}
              {t.affiliateBox.platformTools})
            </span>
          </span>
          <ChevronDown
            className={`h-4 w-4 shrink-0 text-ink-muted transition-transform ${
              toolkitOpen ? "rotate-180" : ""
            }`}
            aria-hidden="true"
          />
        </button>

        {toolkitOpen ? (
          <div
            ref={panelRef}
            id={toolkitPanelId}
            className="mt-2 space-y-2 border-t border-hairline pt-3"
          >
            <p className="text-xs text-ink-muted">
              {t.affiliateBox.toolkitIntro}
            </p>

            <AffiliateLink
              slug="dropship"
              partner="Dropship.io"
              sourcePage={sourcePage}
              className="flex min-h-11 items-center justify-between gap-2 rounded-lg bg-paper/75 px-3.5 py-2.5 text-xs transition-colors hover:bg-surface-tint"
            >
              <div>
                <p className="font-semibold text-ink">
                  {t.affiliateBox.mineaTitle}
                </p>
                <p className="text-ink-muted">{t.affiliateBox.mineaSub}</p>
              </div>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
            </AffiliateLink>

            <AffiliateLink
              slug={slugs.autods}
              partner="AutoDS"
              sourcePage={sourcePage}
              className="flex min-h-11 items-center justify-between gap-2 rounded-lg bg-paper/75 px-3.5 py-2.5 text-xs transition-colors hover:bg-surface-tint"
            >
              <div>
                <p className="font-semibold text-ink">
                  {t.affiliateBox.autodsTitle}
                </p>
                <p className="text-ink-muted">{t.affiliateBox.autodsSub}</p>
              </div>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
            </AffiliateLink>

            {slugs.zendrop ? (
              <AffiliateLink
                slug={slugs.zendrop}
                partner="Zendrop"
                sourcePage={sourcePage}
                className="flex min-h-11 items-center justify-between gap-2 rounded-lg bg-paper/75 px-3.5 py-2.5 text-xs transition-colors hover:bg-surface-tint"
              >
                <div>
                  <p className="font-semibold text-ink">
                    {t.affiliateBox.zendropTitle}
                  </p>
                  <p className="text-ink-muted">{t.affiliateBox.zendropSub}</p>
                </div>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
              </AffiliateLink>
            ) : null}

            <div className="flex items-start gap-2.5 rounded-lg bg-jade-tint px-3.5 py-3 text-xs text-ink">
              <Store
                className="mt-0.5 h-4 w-4 shrink-0 text-jade"
                aria-hidden="true"
              />
              <p className="leading-relaxed">
                {t.affiliateBox.noStoreYet}{" "}
                <AffiliateLink
                  slug="shopify"
                  partner="Shopify"
                  sourcePage={sourcePage}
                  className="font-semibold text-jade underline decoration-jade/50 underline-offset-4 hover:text-ink"
                >
                  {t.affiliateBox.shopifyCta}
                </AffiliateLink>{" "}
                {t.affiliateBox.shopifySuffix}
              </p>
            </div>
          </div>
        ) : null}
      </div>

      {/* Clear 12px Affiliate Disclosure */}
      <p className="mt-3 border-t border-hairline pt-2.5 text-pretty text-xs leading-relaxed text-ink-muted">
        {t.affiliateBox.disclosureText}{" "}
        <Link
          href="/disclosure"
          className="whitespace-nowrap font-semibold text-ink underline decoration-hairline-strong underline-offset-4 hover:text-signal-text"
        >
          {t.affiliateBox.ftcDisclosure}
        </Link>
      </p>
    </div>
  );
}
