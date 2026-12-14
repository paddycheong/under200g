"use client";

import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, Layers, Scale, Sparkles } from "lucide-react";
import { getLocalizedDrop } from "@/lib/i18n";
import type { DropProduct } from "@/lib/types";
import { DropsDirectory } from "./DropsDirectory";
import { NewsletterForm } from "./NewsletterForm";
import { NoBatteryIcon, NoLiquidIcon } from "./ComplianceIcons";
import { useLanguage } from "./LanguageProvider";

interface HomePageViewProps {
  drops: DropProduct[];
}

function formatUsd(value: number): string {
  return `$${value.toFixed(2)}`;
}

export function HomePageView({ drops }: HomePageViewProps) {
  const { locale, t } = useLanguage();
  const featuredDrop = drops[0] ?? null;
  const ledgerDrops = drops.slice(0, 3);
  const plottedDrops = [...ledgerDrops].sort(
    (a, b) => a.specs.weightGrams - b.specs.weightGrams
  );
  const avgLanded =
    drops.length > 0
      ? drops.reduce((sum, d) => sum + d.specs.estLandedCostUsd, 0) / drops.length
      : 0;
  const avgMargin =
    drops.length > 0
      ? drops.reduce((sum, d) => sum + d.specs.estGrossMarginUsd, 0) / drops.length
      : 0;

  return (
    <>
      {/* Editorial Asymmetric Hero */}
      <section className="relative z-10 border-b border-hairline bg-transparent">
        <div className="mx-auto max-w-6xl px-4 pb-4 pt-4 sm:px-6 sm:pb-10 sm:pt-11">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            {/* Left 7 Columns */}
            <div className="lg:col-span-7">
              <h1 className="font-display text-balance text-3xl font-bold leading-[1.1] tracking-[-0.025em] text-ink sm:text-5xl sm:leading-[1.06]">
                {t.home.heroTitle}
              </h1>

              <p className="mt-2.5 max-w-[54ch] text-pretty text-sm leading-relaxed text-ink-secondary sm:mt-4 sm:text-base">
                {t.home.heroSubtitle}
              </p>

              {/* Inline Pre-Vetted Baseline Ledger */}
              <ul
                className="mt-3 flex flex-wrap items-center gap-x-3.5 gap-y-1.5 border-y border-hairline py-2 text-xs font-semibold text-ink sm:mt-5 sm:gap-x-5 sm:gap-y-2 sm:py-3"
                aria-label={t.home.baselineAria}
              >
                <li className="inline-flex items-center gap-1.5">
                  <Scale className="h-4 w-4 text-jade" aria-hidden="true" />
                  <span>{t.home.under200gSingle}</span>
                </li>
                <li className="inline-flex items-center gap-1.5">
                  <NoBatteryIcon className="h-4 w-4 text-jade" />
                  <span>{t.home.batteryFree}</span>
                </li>
                <li className="inline-flex items-center gap-1.5">
                  <NoLiquidIcon className="h-4 w-4 text-jade" />
                  <span>{t.home.zeroLiquid}</span>
                </li>
                <li className="inline-flex items-center gap-1.5">
                  <Layers className="h-4 w-4 text-jade" aria-hidden="true" />
                  <span>{t.home.bundleRetail}</span>
                </li>
                <li className="inline-flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4 text-signal-text" aria-hidden="true" />
                  <span>{t.home.viralHook}</span>
                </li>
              </ul>

              {/* Focused Action Row */}
              {featuredDrop ? (
                <div className="mt-3.5 flex flex-wrap items-center gap-2.5 sm:mt-5 sm:gap-3">
                  <Link
                    href={`/drops/${featuredDrop.slug}`}
                    className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-signal px-3.5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-signal-hover sm:px-4 sm:text-sm"
                  >
                    <span>
                      {t.home.inspectDrop} #{featuredDrop.id}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/stack"
                    className="inline-flex min-h-11 items-center rounded-lg border border-hairline-strong bg-surface px-3.5 py-2.5 text-xs font-semibold text-ink transition-colors hover:border-ink sm:px-4 sm:text-sm"
                  >
                    {t.home.sourcingStackCta}
                  </Link>
                </div>
              ) : null}
            </div>

            {/* Right 5 Columns: Calibrated 0g–200g Air-Packet Envelope Ledger */}
            {drops.length > 0 ? (
              <div className="hidden lg:col-span-5 lg:block">
                <div className="overflow-hidden rounded-2xl border border-hairline-strong bg-surface">
                  <div className="flex items-center justify-between border-b border-hairline bg-surface-tint/65 px-5 py-3">
                    <span className="font-mono text-xs font-bold text-ink tabular-nums">
                      {t.home.envelopeHeader}
                    </span>
                    <span className="font-mono text-xs font-semibold text-jade tabular-nums">
                      {drops.length > 3
                        ? `${t.home.latestOf} ${drops.length}`
                        : `${drops.length} ${t.home.liveDropsCount}`}
                    </span>
                  </div>

                  <div className="p-5">
                    <div className="relative rounded-lg bg-paper px-3 pb-2.5 pt-8">
                      <div className="relative h-2 w-full rounded-full bg-surface-tint">
                        {[0, 25, 50, 75, 100].map((tick) => (
                          <span
                            key={tick}
                            className="absolute top-0 h-2 w-px bg-hairline-strong"
                            style={{ left: `${tick}%` }}
                            aria-hidden="true"
                          />
                        ))}
                        {plottedDrops.map((drop, index) => {
                          const loc = getLocalizedDrop(drop, locale);
                          const leftPct = Math.min(
                            94,
                            Math.max(
                              6,
                              Math.round((drop.specs.weightGrams / 200) * 100)
                            )
                          );
                          const nextDrop = plottedDrops[index + 1];
                          const prevDrop = plottedDrops[index - 1];
                          const nextPct = nextDrop
                            ? Math.round((nextDrop.specs.weightGrams / 200) * 100)
                            : 999;
                          const prevPct = prevDrop
                            ? Math.round((prevDrop.specs.weightGrams / 200) * 100)
                            : -999;
                          const crowdedRight = nextPct - leftPct < 15;
                          const crowdedLeft = leftPct - prevPct < 15;

                          const labelAlignClass = crowdedRight
                            ? "right-1/2 translate-x-1"
                            : crowdedLeft
                            ? "left-1/2 -translate-x-1"
                            : "left-1/2 -translate-x-1/2";

                          return (
                            <Link
                              key={drop.id}
                              href={`/drops/${drop.slug}`}
                              aria-label={`#${drop.id} (${drop.specs.weightGrams}g): ${loc.title}`}
                              className="group/pin absolute top-1/2 z-10 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-signal"
                              style={{ left: `${leftPct}%` }}
                            >
                              <span
                                className={`pointer-events-none absolute -top-5 whitespace-nowrap rounded bg-surface px-1.5 py-0.5 font-mono text-xs font-bold leading-none text-signal-text ring-1 ring-hairline transition-colors group-hover/pin:bg-signal group-hover/pin:text-white group-hover/pin:ring-signal ${labelAlignClass}`}
                              >
                                #{drop.id}
                              </span>
                              <span className="h-3.5 w-3.5 rounded-full border-2 border-surface bg-signal transition-transform group-hover/pin:scale-125" />
                            </Link>
                          );
                        })}
                      </div>
                      <div className="relative mt-2 h-4 font-mono text-xs text-ink-muted tabular-nums">
                        <span className="absolute left-0">0g</span>
                        <span className="absolute left-1/4 -translate-x-1/2">
                          50g
                        </span>
                        <span className="absolute left-1/2 -translate-x-1/2">
                          100g
                        </span>
                        <span className="absolute left-3/4 -translate-x-1/2">
                          150g
                        </span>
                        <span className="absolute right-0">200g</span>
                      </div>
                    </div>

                    {/* Active Radar Averages */}
                    <div className="mt-4 grid grid-cols-2 divide-x divide-hairline border-y border-hairline py-3">
                      <div className="pr-3">
                        <p className="text-xs font-medium text-ink-muted">
                          {t.home.avgSingleLanded}
                        </p>
                        <p className="mt-0.5 font-mono text-base font-bold text-ink tabular-nums">
                          {formatUsd(avgLanded)}
                        </p>
                      </div>
                      <div className="pl-4">
                        <p className="text-xs font-medium text-ink-muted">
                          {t.home.avgBundleProfit}
                        </p>
                        <p className="mt-0.5 font-mono text-base font-bold text-jade tabular-nums">
                          +{formatUsd(avgMargin)}
                        </p>
                      </div>
                    </div>

                    {/* Direct Dispatch Rows */}
                    <ul className="mt-3 divide-y divide-hairline">
                      {ledgerDrops.map((drop) => {
                        const loc = getLocalizedDrop(drop, locale);
                        return (
                          <li key={drop.id}>
                            <Link
                              href={`/drops/${drop.slug}`}
                              className="group flex items-center justify-between gap-3 py-2.5 text-xs transition-colors hover:text-signal-text"
                            >
                              <span className="min-w-0 flex-1 truncate font-semibold text-ink group-hover:text-signal-text">
                                <span className="mr-2 font-mono text-signal-text">
                                  #{drop.id}
                                </span>
                                {loc.title}
                              </span>
                              <span className="shrink-0 font-mono text-ink-secondary tabular-nums">
                                {drop.specs.weightGrams}g ·{" "}
                                <strong className="text-jade">
                                  +{formatUsd(drop.specs.estGrossMarginUsd)}
                                </strong>
                              </span>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {/* Core Interactive Directory */}
      <Suspense
        fallback={
          <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
            <p className="text-sm text-ink-secondary">Loading vetted drops...</p>
          </section>
        }
      >
        <DropsDirectory drops={drops} />
      </Suspense>

      {/* Editorial 3-Column Vetting Ledger */}
      <section className="relative z-10 border-y border-hairline bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
          <h2 className="font-display max-w-[28ch] text-balance text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            {t.home.vettingHeading}
          </h2>

          <div className="mt-8 grid divide-y divide-hairline border-t border-hairline md:grid-cols-3 md:divide-x md:divide-y-0">
            <div className="py-6 md:py-7 md:pr-7">
              <p className="font-mono text-2xl font-bold tracking-tight text-signal-text tabular-nums">
                2–4 mo
              </p>
              <h3 className="mt-2 font-display text-base font-bold text-ink">
                {t.home.pillar1Title}
              </h3>
              <p className="mt-2 max-w-[36ch] text-pretty text-sm leading-relaxed text-ink-secondary">
                {t.home.pillar1Body}
              </p>
            </div>

            <div className="py-6 md:px-7 md:py-7">
              <p className="font-mono text-2xl font-bold tracking-tight text-jade tabular-nums">
                &lt;200g
              </p>
              <h3 className="mt-2 font-display text-base font-bold text-ink">
                {t.home.pillar2Title}
              </h3>
              <p className="mt-2 max-w-[36ch] text-pretty text-sm leading-relaxed text-ink-secondary">
                {t.home.pillar2Body}
              </p>
            </div>

            <div className="py-6 md:py-7 md:pl-7">
              <p className="font-mono text-2xl font-bold tracking-tight text-ink tabular-nums">
                $24.99+
              </p>
              <h3 className="mt-2 font-display text-base font-bold text-ink">
                {t.home.pillar3Title}
              </h3>
              <p className="mt-2 max-w-[36ch] text-pretty text-sm leading-relaxed text-ink-secondary">
                {t.home.pillar3Body}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Inverted Dark-Ink Friday Radar Showcase Band */}
      <section
        id="weekly-radar"
        className="relative z-10 mx-auto max-w-6xl scroll-mt-20 px-4 py-14 sm:px-6 sm:py-16"
      >
        <div className="overflow-hidden rounded-2xl bg-surface-dark p-5 text-[#F5F2EB] sm:p-10">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="min-w-0 lg:col-span-7">
              <h2 className="font-display text-balance text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {t.home.radarHeading}
              </h2>
              <p className="mt-3 max-w-[54ch] text-pretty text-sm leading-relaxed text-[#D8D3C7]">
                {t.home.radarBody}
              </p>
              <div className="mt-6 max-w-xl">
                <NewsletterForm source="home_weekly_radar" variant="dark" />
              </div>
            </div>

            <div className="min-w-0 lg:col-span-5">
              <div className="rounded-xl bg-white/[0.06] p-4 sm:p-5">
                <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3 font-mono text-xs text-[#D5CFC2]">
                  <span className="truncate">{t.home.previewHeader}</span>
                  <span className="shrink-0 text-[#FF9B7D]">
                    {t.home.previewReadTime}
                  </span>
                </div>
                <ul className="mt-3.5 space-y-3 text-xs">
                  {drops.slice(0, 2).map((drop) => {
                    const loc = getLocalizedDrop(drop, locale);
                    return (
                      <li
                        key={drop.id}
                        className="flex items-baseline justify-between gap-3 border-b border-white/10 pb-2.5"
                      >
                        <span className="min-w-0 flex-1 truncate font-medium text-white">
                          <span className="mr-1.5 font-mono text-[#FF9B7D]">
                            #{drop.id}
                          </span>
                          {loc.title}
                        </span>
                        <span className="shrink-0 font-mono text-[#76DCD1] tabular-nums">
                          {drop.specs.weightGrams}g · +
                          {formatUsd(drop.specs.estGrossMarginUsd)}
                        </span>
                      </li>
                    );
                  })}
                  <li className="flex items-baseline justify-between gap-3 text-[#C9C3B6]">
                    <span className="min-w-0 flex-1 truncate">
                      {t.home.nextUntappedPick}
                    </span>
                    <span className="shrink-0 font-mono">
                      {t.home.under200gLabel}
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
