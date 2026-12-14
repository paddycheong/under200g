"use client";

import Link from "next/link";
import Image from "next/image";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Layers,
  Magnet,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import type { AffiliateMatchType } from "@/data/affiliates";
import {
  CATEGORY_LABELS,
  formatLocalizedDate,
  getLocalizedDrop,
} from "@/lib/i18n";
import type { DropProduct } from "@/lib/types";
import { AffiliateActionBox } from "./AffiliateActionBox";
import { SaturationBadge } from "./SaturationBadge";
import { WeightGauge } from "./WeightGauge";
import { CopyShortLinkButton } from "./CopyShortLinkButton";
import { TikTokStoryboard } from "./TikTokStoryboard";
import { MobileTeardownDock } from "./MobileTeardownDock";
import { StickyScrollRail } from "./StickyScrollRail";
import { NewsletterForm } from "./NewsletterForm";
import {
  NoBatteryIcon,
  NoLiquidIcon,
  NoMagnetIcon,
} from "./ComplianceIcons";
import { useLanguage } from "./LanguageProvider";

interface DropTeardownViewProps {
  drop: DropProduct;
  relatedDrops: DropProduct[];
  cjMatchType: AffiliateMatchType;
  aeMatchType: AffiliateMatchType;
}

function formatUsd(value: number): string {
  return `$${value.toFixed(2)}`;
}

export function DropTeardownView({
  drop,
  relatedDrops,
  cjMatchType,
  aeMatchType,
}: DropTeardownViewProps) {
  const { locale, t } = useLanguage();
  const loc = getLocalizedDrop(drop, locale);
  const categoryLabels = CATEGORY_LABELS[locale];

  const sourcePage = `/drops/${drop.slug}`;
  const hasGallery = Boolean(drop.gallery && drop.gallery.length > 0);
  const grossMarginPct = Math.round(
    (drop.specs.estGrossMarginUsd / drop.specs.recommendedBundlePriceUsd) * 100
  );
  const estPaymentFee = (drop.specs.recommendedBundlePriceUsd * 0.029 + 0.3).toFixed(2);
  const soloTotalUsd =
    drop.specs.bundlePackSize * drop.specs.estLandedCostUsd;
  const bundleSavingsUsd = Math.max(
    0,
    soloTotalUsd - drop.specs.estBundleLandedCostUsd
  );
  const rawUnitsCostUsd =
    drop.specs.bundlePackSize * drop.specs.estProductCostUsd;
  const impliedCombinedShipUsd =
    drop.specs.estBundleLandedCostUsd - rawUnitsCostUsd;

  const bundleFormulaNote =
    impliedCombinedShipUsd >= drop.specs.estShippingUsd
      ? `${drop.specs.bundlePackSize} × ${formatUsd(
          drop.specs.estProductCostUsd
        )} + ${formatUsd(impliedCombinedShipUsd)} ${
          t.dropPage.bundleCombinedLabel
        } ${drop.specs.bundleWeightGrams}g (${
          t.dropPage.bundleSavingsPrefix
        } ${formatUsd(bundleSavingsUsd)})`
      : `${t.dropPage.bundleMultiPackNote} (${drop.specs.bundleWeightGrams}g · ${
          t.dropPage.bundleSavingsPrefix
        } ${formatUsd(bundleSavingsUsd)})`;

  return (
    <>
      <article className="relative z-10 mx-auto max-w-6xl px-4 pb-12 pt-4 sm:px-6 sm:pt-6 lg:pb-14">
        {/* Top Navigation Row & Copyable Short Link */}
        <div className="flex items-center justify-between gap-2">
          <Link
            href="/#fresh-drops"
            className="inline-flex min-h-11 sm:min-h-9 items-center gap-1.5 text-xs font-semibold text-ink-secondary transition-colors hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{t.dropPage.allVettedDrops}</span>
          </Link>

          <CopyShortLinkButton dropId={drop.id} />
        </div>

        {/* Clean 3-Token Header */}
        <header className="mt-2 border-b border-hairline pb-3.5 sm:mt-2.5 sm:pb-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-surface-dark px-2.5 py-1 font-mono text-xs font-bold text-[#FFFDF9] tabular-nums">
              {t.dropPage.dropLabel} #{drop.id}
            </span>
            <span className="rounded-md bg-surface-tint px-2.5 py-1 text-xs font-semibold text-ink">
              {categoryLabels[drop.category]}
            </span>
            <SaturationBadge
              level={drop.saturation}
              showLabelPrefix
              interactive
            />
          </div>

          <h1 className="mt-2 font-display text-balance text-2xl font-bold tracking-[-0.02em] text-ink sm:text-4xl">
            {loc.title}
          </h1>

          <p className="mt-1.5 max-w-[56ch] text-pretty text-sm leading-relaxed text-ink-secondary sm:text-base">
            {loc.shortSummary}
          </p>

          {loc.highlights.length > 0 ? (
            <ul className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-semibold text-ink-secondary">
              {loc.highlights.map((item) => (
                <li key={item} className="inline-flex items-center gap-1.5">
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-signal"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          ) : null}
        </header>

        {/* Main 12-Col Layout */}
        <div className="mt-4 grid gap-7 sm:mt-5 lg:grid-cols-12">
          {/* Left Column (7 cols) */}
          <div className="space-y-6 lg:col-span-7">
            {/* Hero Visual Frame */}
            <div className="overflow-hidden rounded-2xl border border-hairline bg-surface">
              <div className="relative aspect-[4/3] w-full bg-surface-tint">
                <Image
                  src={drop.imageUrl}
                  alt={loc.title}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 60vw"
                  className="object-cover"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-hairline bg-paper/65 px-4 py-2.5 text-xs text-ink-muted">
                <span>
                  {drop.photoSource === "real_photo"
                    ? t.dropPage.verifiedRealPhoto
                    : t.dropPage.studioRenderNote}
                </span>
                <span className="font-mono text-xs text-ink-secondary tabular-nums">
                  {t.dropPage.verifiedDate}{" "}
                  {formatLocalizedDate(drop.publishedAt, locale)} ·{" "}
                  {drop.specs.weightGrams}g ({drop.specs.bundlePackSize}x ={" "}
                  {drop.specs.bundleWeightGrams}g)
                </span>
              </div>

              {hasGallery && drop.gallery ? (
                <div className="grid grid-cols-3 gap-2 border-t border-hairline bg-surface p-3">
                  {drop.gallery.map((media, idx) => (
                    <div
                      key={`${media.url}-${idx}`}
                      className="relative aspect-[4/3] overflow-hidden rounded-lg bg-surface-tint"
                    >
                      <Image
                        src={media.url}
                        alt={media.caption ?? `${loc.title} view ${idx + 2}`}
                        fill
                        sizes="200px"
                        className="object-cover"
                      />
                    </div>
                  ))}
                </div>
              ) : null}
            </div>

            {/* MOBILE-ONLY IMMEDIATE ECONOMICS STRIP */}
            <div className="rounded-2xl border border-hairline-strong bg-surface p-4 lg:hidden">
              <div className="grid grid-cols-3 divide-x divide-hairline text-left">
                <div className="pr-2">
                  <p className="text-xs font-medium text-ink-muted">
                    {t.dropPage.landed}
                  </p>
                  <p className="mt-0.5 font-mono text-base font-bold text-ink tabular-nums whitespace-nowrap">
                    {formatUsd(drop.specs.estLandedCostUsd)}
                  </p>
                </div>
                <div className="px-3">
                  <p className="text-xs font-medium text-ink-muted">
                    {drop.specs.bundlePackSize}x {t.dropPage.target}
                  </p>
                  <p className="mt-0.5 font-mono text-base font-bold text-ink tabular-nums whitespace-nowrap">
                    {formatUsd(drop.specs.recommendedBundlePriceUsd)}
                  </p>
                </div>
                <div className="pl-3">
                  <p className="text-xs font-medium text-ink-muted">
                    {t.dropPage.margin} ({grossMarginPct}%)
                  </p>
                  <p className="mt-0.5 font-mono text-base font-bold text-jade tabular-nums whitespace-nowrap">
                    +{formatUsd(drop.specs.estGrossMarginUsd)}
                  </p>
                </div>
              </div>
            </div>

            {/* 1. China Trend Signal */}
            <section className="rounded-2xl border border-hairline bg-surface p-5 sm:p-6">
              <div className="flex items-center gap-2.5">
                <TrendingUp
                  className="h-5 w-5 shrink-0 text-signal-text"
                  aria-hidden="true"
                />
                <h2 className="font-display text-lg font-bold tracking-tight text-ink">
                  {t.dropPage.chinaSignalTitle}
                </h2>
              </div>
              <p className="mt-3 max-w-[56ch] text-pretty text-sm leading-relaxed text-ink-secondary">
                {loc.intelligence.chinaSignal}
              </p>
            </section>

            {/* 2. Bundle Merchandising Strategy */}
            <section className="rounded-2xl border border-hairline bg-surface p-5 sm:p-6">
              <div className="flex items-center gap-2.5">
                <Layers
                  className="h-5 w-5 shrink-0 text-jade"
                  aria-hidden="true"
                />
                <h2 className="font-display text-lg font-bold tracking-tight text-ink">
                  {t.dropPage.bundleHackTitle}
                </h2>
              </div>
              <p className="mt-3 max-w-[56ch] text-pretty text-sm leading-relaxed text-ink-secondary">
                {loc.intelligence.bundleHack}
              </p>
            </section>

            {/* 3. Logistics & IP Compliance Ledger */}
            <section className="rounded-2xl border border-hairline bg-surface p-5 sm:p-6">
              <div className="flex items-center gap-2.5">
                <ShieldCheck
                  className="h-5 w-5 shrink-0 text-jade"
                  aria-hidden="true"
                />
                <h2 className="font-display text-lg font-bold tracking-tight text-ink">
                  {t.dropPage.logisticsTitle}
                </h2>
              </div>

              <div className="mt-4">
                <WeightGauge
                  weightGrams={drop.specs.weightGrams}
                  bundlePackSize={drop.specs.bundlePackSize}
                  bundleWeightGrams={drop.specs.bundleWeightGrams}
                />
              </div>

              <div className="mt-5 grid grid-cols-3 divide-x divide-hairline border-y border-hairline py-3 text-xs">
                <div className="flex flex-col gap-1 pr-2 sm:flex-row sm:items-center sm:gap-2">
                  <NoBatteryIcon className="h-4 w-4 shrink-0 text-jade" />
                  <div>
                    <p className="text-ink-muted">{t.dropPage.battery}</p>
                    <p className="font-semibold text-jade">
                      {t.dropPage.noBattery}
                    </p>
                  </div>
                </div>
                <div className="flex flex-col gap-1 px-3 sm:flex-row sm:items-center sm:gap-2">
                  <NoLiquidIcon className="h-4 w-4 shrink-0 text-jade" />
                  <div>
                    <p className="text-ink-muted">{t.dropPage.liquid}</p>
                    <p className="font-semibold text-jade">{t.dropPage.dry}</p>
                  </div>
                </div>
                <div className="flex flex-col gap-1 pl-3 sm:flex-row sm:items-center sm:gap-2">
                  {drop.specs.hasMagnet ? (
                    <Magnet
                      className="h-4 w-4 shrink-0 text-amber-ink"
                      aria-hidden="true"
                    />
                  ) : (
                    <NoMagnetIcon className="h-4 w-4 shrink-0 text-jade" />
                  )}
                  <div>
                    <p className="text-ink-muted">{t.dropPage.magnet}</p>
                    <p
                      className={`font-semibold ${
                        drop.specs.hasMagnet ? "text-amber-ink" : "text-jade"
                      }`}
                    >
                      {drop.specs.hasMagnet
                        ? t.dropPage.smallFlagged
                        : t.dropPage.noMagnet}
                    </p>
                  </div>
                </div>
              </div>

              {drop.specs.hasMagnet ? (
                <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-amber-tint p-3.5 text-xs text-amber-ink">
                  <AlertTriangle
                    className="mt-0.5 h-4 w-4 shrink-0"
                    aria-hidden="true"
                  />
                  <p className="max-w-[54ch] text-pretty leading-relaxed">
                    <strong>{t.dropPage.magnetWarningLead}</strong>{" "}
                    {t.dropPage.magnetWarningBody}
                  </p>
                </div>
              ) : null}

              <p className="mt-4 max-w-[56ch] text-pretty text-sm leading-relaxed text-ink-secondary">
                {loc.intelligence.riskCheck}
              </p>
            </section>

            {/* 4. 3-Beat Filmable TikTok Storyboard Card */}
            <TikTokStoryboard script={loc.intelligence.viralHookScript} />
          </div>

          {/* Right Column (5 cols) */}
          <aside className="lg:col-span-5">
            <StickyScrollRail>
              <div className="rounded-2xl border border-hairline bg-surface p-4 sm:p-5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-base font-bold tracking-tight text-ink">
                    {t.dropPage.unitEconomicsTitle}
                  </h2>
                  <span className="shrink-0 whitespace-nowrap rounded-full bg-jade-tint px-2.5 py-0.5 font-mono text-xs font-bold text-jade tabular-nums">
                    {grossMarginPct}% {t.dropPage.grossBadge}
                  </span>
                </div>

                <dl className="mt-2.5 divide-y divide-hairline text-sm">
                  <div className="flex items-center justify-between gap-4 py-1.5">
                    <dt className="text-ink-secondary">
                      {t.dropPage.estSourcingCost}
                    </dt>
                    <dd className="shrink-0 whitespace-nowrap text-right font-mono font-semibold text-ink tabular-nums">
                      {formatUsd(drop.specs.estProductCostUsd)}
                    </dd>
                  </div>

                  <div className="flex items-center justify-between gap-4 py-1.5">
                    <dt className="text-ink-secondary">
                      {t.dropPage.estAirPacketShip}
                    </dt>
                    <dd className="shrink-0 whitespace-nowrap text-right font-mono font-semibold text-ink tabular-nums">
                      {formatUsd(drop.specs.estShippingUsd)}
                    </dd>
                  </div>

                  <div className="flex items-center justify-between gap-4 py-1.5">
                    <dt className="font-semibold text-ink">
                      {t.dropPage.singleLandedCost}
                    </dt>
                    <dd className="shrink-0 whitespace-nowrap text-right font-mono font-bold text-ink tabular-nums">
                      {formatUsd(drop.specs.estLandedCostUsd)}
                    </dd>
                  </div>

                  <div className="py-1.5">
                    <div className="flex items-center justify-between gap-4">
                      <dt className="text-ink-secondary">
                        {drop.specs.bundlePackSize}x {t.dropPage.bundleLanded} (
                        {drop.specs.bundleWeightGrams}g)
                      </dt>
                      <dd className="shrink-0 whitespace-nowrap text-right font-mono font-semibold text-ink tabular-nums">
                        {formatUsd(drop.specs.estBundleLandedCostUsd)}
                      </dd>
                    </div>
                    <p className="mt-1 text-pretty text-xs text-ink-muted">
                      {bundleFormulaNote}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-4 py-1.5">
                    <dt className="text-ink-secondary">
                      {t.dropPage.recommendedRetail}
                    </dt>
                    <dd className="shrink-0 whitespace-nowrap text-right font-mono font-semibold text-ink tabular-nums">
                      {formatUsd(drop.specs.recommendedBundlePriceUsd)}
                    </dd>
                  </div>

                  <div className="flex items-center justify-between gap-4 pt-2.5">
                    <dt className="font-bold text-ink">
                      {t.dropPage.estBundleProfit}
                    </dt>
                    <dd className="shrink-0 whitespace-nowrap text-right font-mono text-lg font-bold text-jade tabular-nums">
                      +{formatUsd(drop.specs.estGrossMarginUsd)}
                    </dd>
                  </div>
                </dl>

                <p className="mt-2.5 border-t border-hairline pt-2 text-pretty text-xs leading-relaxed text-ink-muted">
                  {t.dropPage.excludesFeesNote.replace("{fee}", estPaymentFee)}
                </p>
              </div>

              <AffiliateActionBox
                dropId={drop.id}
                slugs={drop.affiliateSlugs}
                sourcePage={sourcePage}
                cjMatchType={cjMatchType}
                aeMatchType={aeMatchType}
              />
            </StickyScrollRail>
          </aside>
        </div>

        {/* Adaptive Related Drops */}
        {relatedDrops.length > 0 ? (
          <section className="mt-14 border-t border-hairline pt-10">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-xl font-bold tracking-tight text-ink">
                {relatedDrops.length === 1
                  ? t.dropPage.nextVettedDrop
                  : t.dropPage.moreVettedDrops}
              </h2>
              <Link
                href="/#fresh-drops"
                className="inline-flex min-h-11 items-center text-xs font-semibold text-ink-secondary hover:text-signal-text sm:min-h-9"
              >
                {t.dropPage.viewAll}
              </Link>
            </div>

            {relatedDrops.length === 1 ? (
              (() => {
                const rel = relatedDrops[0];
                const relLoc = getLocalizedDrop(rel, locale);
                return (
                  <Link
                    href={`/drops/${rel.slug}`}
                    className="group mt-4 flex flex-col justify-between gap-4 rounded-2xl border border-hairline bg-surface p-5 transition-colors hover:border-ink sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded bg-surface-dark px-2 py-0.5 font-mono text-xs font-bold text-white">
                          #{rel.id}
                        </span>
                        <span className="text-xs font-semibold text-ink-secondary">
                          {categoryLabels[rel.category]}
                        </span>
                        <SaturationBadge level={rel.saturation} />
                      </div>
                      <p className="mt-2 font-display text-balance text-lg font-bold text-ink group-hover:text-signal-text">
                        {relLoc.title}
                      </p>
                      <p className="mt-1 font-mono text-xs text-ink-secondary tabular-nums">
                        {rel.specs.weightGrams}g · {t.dropPage.landed}{" "}
                        {formatUsd(rel.specs.estLandedCostUsd)} ·{" "}
                        {t.dropPage.bundleMarginLabel}{" "}
                        <strong className="text-jade">
                          +{formatUsd(rel.specs.estGrossMarginUsd)}
                        </strong>
                      </p>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-ink group-hover:text-signal-text">
                      {t.dropPage.inspectTeardown}
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </Link>
                );
              })()
            ) : (
              <div
                className={`mt-4 grid gap-4 ${
                  relatedDrops.length === 2 ? "sm:grid-cols-2" : "sm:grid-cols-3"
                }`}
              >
                {relatedDrops.map((item) => {
                  const itemLoc = getLocalizedDrop(item, locale);
                  return (
                    <Link
                      key={item.id}
                      href={`/drops/${item.slug}`}
                      className="group rounded-xl border border-hairline bg-surface p-4 transition-colors hover:border-ink"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold text-ink">
                          #{item.id}
                        </span>
                        <SaturationBadge level={item.saturation} />
                      </div>
                      <p className="mt-2 font-display text-sm font-bold text-ink group-hover:text-signal-text">
                        {itemLoc.title}
                      </p>
                      <p className="mt-2 font-mono text-xs text-ink-secondary tabular-nums">
                        {item.specs.weightGrams}g · {t.dropPage.landed}{" "}
                        {formatUsd(item.specs.estLandedCostUsd)} ·{" "}
                        <strong className="text-jade">
                          +{formatUsd(item.specs.estGrossMarginUsd)}
                        </strong>
                      </p>
                    </Link>
                  );
                })}
              </div>
            )}
          </section>
        ) : null}

        {/* Bottom Dark-Ink Friday Radar Band */}
        <section
          id="drop-newsletter"
          className="mt-12 rounded-2xl bg-surface-dark p-6 text-[#F5F2EB] sm:p-8"
        >
          <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <h2 className="font-display text-balance text-xl font-bold tracking-tight text-white">
                {t.dropPage.bottomRadarTitle}
              </h2>
              <p className="mt-1.5 max-w-[54ch] text-pretty text-xs leading-relaxed text-[#D5CFC2]">
                {t.dropPage.bottomRadarSubtitle}
              </p>
            </div>
            <div className="lg:col-span-7">
              <NewsletterForm source={`drop_${drop.id}`} variant="dark" />
            </div>
          </div>
        </section>
      </article>

      <MobileTeardownDock
        dropId={drop.id}
        cjSlug={drop.affiliateSlugs.cj}
        bundlePackSize={drop.specs.bundlePackSize}
        marginFormatted={`+${formatUsd(drop.specs.estGrossMarginUsd)}`}
        viralHookScript={loc.intelligence.viralHookScript}
        sourcePage={sourcePage}
      />
    </>
  );
}
