"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, Compass } from "lucide-react";
import { SOURCING_STACK, type StackTool } from "@/data/stack";
import { AffiliateLink } from "./AffiliateLink";
import { useLanguage } from "./LanguageProvider";

const STAGE_CONFIGS = [
  { toolIds: ["cjdropshipping", "aliexpress", "zendrop"], primaryToolId: "cjdropshipping" },
  { toolIds: ["minea"], primaryToolId: "" },
  { toolIds: ["shopify", "autods"], primaryToolId: "shopify" },
];

export function StackPageView() {
  const { t } = useLanguage();
  const byId = new Map<string, StackTool>(
    SOURCING_STACK.map((tool) => [tool.id, tool])
  );

  return (
    <div className="relative z-10 mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
      <header className="border-b border-hairline pb-8">
        <h1 className="font-display max-w-[26ch] text-balance text-3xl font-bold tracking-[-0.025em] text-ink sm:text-4xl">
          {t.stack.title}
        </h1>
        <p className="mt-3 max-w-[56ch] text-pretty text-sm leading-relaxed text-ink-secondary sm:text-base">
          {t.stack.subtitle}
        </p>
        <p className="mt-2.5 max-w-[54ch] text-pretty text-xs text-ink-muted">
          {t.stack.disclosureLead}{" "}
          <Link
            href="/disclosure"
            className="whitespace-nowrap font-semibold text-ink underline decoration-hairline-strong underline-offset-4 hover:text-signal-text"
          >
            {t.stack.ftcDisclosure}
          </Link>
        </p>

        {/* Beginner Quick-Start Callout */}
        <div className="mt-6 flex flex-col gap-3 rounded-2xl bg-surface-dark p-5 text-[#F5F2EB] sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <Compass
              className="mt-0.5 h-5 w-5 shrink-0 text-[#FF9B7D]"
              aria-hidden="true"
            />
            <div className="max-w-[54ch]">
              <p className="font-display text-sm font-bold text-white">
                {t.stack.starterHeading}
              </p>
              <p className="mt-1 text-pretty text-xs leading-relaxed text-[#D5CFC2]">
                {t.stack.starterBody}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <AffiliateLink
              slug="cj-register"
              partner="CJdropshipping"
              sourcePage="/stack#starter-cj"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-signal px-4 text-xs font-semibold text-white hover:bg-signal-hover whitespace-nowrap"
            >
              <span>{t.stack.openCjFree}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </AffiliateLink>
            <AffiliateLink
              slug="shopify"
              partner="Shopify"
              sourcePage="/stack#starter-shopify"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-4 text-xs font-semibold text-white hover:bg-white/20 whitespace-nowrap"
            >
              <span>{t.stack.shopifyMo}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </AffiliateLink>
          </div>
        </div>
      </header>

      <div className="mt-10 space-y-12">
        {STAGE_CONFIGS.map((stageCfg, stageIdx) => {
          const stageCopy = t.stack.stages[stageIdx];
          const tools = stageCfg.toolIds
            .map((id) => byId.get(id))
            .filter((tool): tool is StackTool => Boolean(tool));

          const isSingleToolStage = tools.length === 1;
          const gridClass = isSingleToolStage
            ? "grid-cols-1"
            : tools.length === 2
            ? "grid-cols-1 md:grid-cols-2"
            : "grid-cols-1 md:grid-cols-3";

          return (
            <section key={stageCopy.stageLabel}>
              <div className="border-b border-hairline pb-4">
                <h2 className="font-display text-balance text-xl font-bold tracking-tight text-ink sm:text-2xl">
                  <span className="font-mono text-sm font-bold uppercase tracking-wider text-signal-text">
                    {stageCopy.stageLabel}
                  </span>
                  <span className="mt-1 block">{stageCopy.heading}</span>
                </h2>
                <p className="mt-2 max-w-[56ch] text-pretty text-sm leading-relaxed text-ink-secondary">
                  {stageCopy.subtitle}
                </p>
              </div>

              <div className={`mt-5 grid gap-5 ${gridClass}`}>
                {tools.map((tool) => {
                  const isPrimary = tool.id === stageCfg.primaryToolId;
                  const badgeClass = isPrimary
                    ? "bg-jade-tint text-jade"
                    : "bg-surface-tint text-ink-secondary";
                  const localizedTool = t.stack.tools[tool.id];
                  const pricingNote =
                    localizedTool?.pricingNote ?? tool.pricingNote;
                  const bestFor = localizedTool?.bestFor ?? tool.bestFor;
                  const ctaLabel = localizedTool?.ctaLabel ?? tool.ctaLabel;
                  const recommendedBadge =
                    localizedTool?.recommendedBadge ?? tool.recommendedBadge;
                  const highlights =
                    localizedTool?.highlights ?? tool.highlights;

                  if (isSingleToolStage) {
                    return (
                      <article
                        key={tool.id}
                        className="grid grid-cols-1 gap-6 rounded-2xl border border-hairline bg-surface p-5 sm:p-6 md:grid-cols-2 md:items-center"
                      >
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="font-display text-lg font-bold text-ink">
                              {tool.name}
                            </h3>
                            {recommendedBadge ? (
                              <span
                                className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${badgeClass}`}
                              >
                                {t.stack.optionalPrefix} {recommendedBadge}
                              </span>
                            ) : null}
                          </div>

                          <p className="mt-1 font-mono text-xs font-medium text-ink-muted">
                            {pricingNote}
                          </p>

                          <p className="mt-3 max-w-[54ch] text-pretty text-sm leading-relaxed text-ink-secondary">
                            {bestFor}
                          </p>

                          <div className="mt-5">
                            <AffiliateLink
                              slug={tool.slug}
                              partner={tool.partner}
                              sourcePage={`/stack#${tool.id}`}
                              className="inline-flex min-h-11 items-center gap-3 rounded-xl border border-hairline-strong bg-paper/75 px-5 py-2.5 text-xs font-semibold text-ink transition-colors hover:border-ink hover:bg-surface-tint"
                            >
                              <span>{ctaLabel}</span>
                              <ArrowUpRight className="h-4 w-4 shrink-0" />
                            </AffiliateLink>
                          </div>
                        </div>

                        <div className="rounded-xl bg-paper p-4 sm:p-5">
                          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-ink-muted">
                            {t.stack.whatToCheck}
                          </p>
                          <ul className="mt-3 space-y-2.5">
                            {highlights.map((item) => (
                              <li
                                key={item}
                                className="flex items-start gap-2 text-xs leading-relaxed text-ink-secondary"
                              >
                                <Check
                                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-jade"
                                  aria-hidden="true"
                                />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </article>
                    );
                  }

                  return (
                    <article
                      key={tool.id}
                      className={`flex flex-col justify-between rounded-2xl border bg-surface p-5 sm:p-6 ${
                        isPrimary ? "border-hairline-strong" : "border-hairline"
                      }`}
                    >
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="font-display text-lg font-bold text-ink">
                            {tool.name}
                          </h3>
                          {recommendedBadge ? (
                            <span
                              className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${badgeClass}`}
                            >
                              {recommendedBadge}
                            </span>
                          ) : null}
                        </div>

                        <p className="mt-1 font-mono text-xs font-medium text-ink-muted">
                          {pricingNote}
                        </p>

                        <p className="mt-3 max-w-[54ch] text-pretty text-sm leading-relaxed text-ink-secondary">
                          {bestFor}
                        </p>

                        <ul className="mt-4 space-y-2 border-t border-hairline pt-4">
                          {highlights.map((item) => (
                            <li
                              key={item}
                              className="flex items-start gap-2 text-xs leading-relaxed text-ink-secondary"
                            >
                              <Check
                                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-jade"
                                aria-hidden="true"
                              />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="mt-6 pt-2">
                        <AffiliateLink
                          slug={tool.slug}
                          partner={tool.partner}
                          sourcePage={`/stack#${tool.id}`}
                          className={`inline-flex min-h-11 w-full items-center justify-between rounded-xl px-4 py-2.5 text-xs font-semibold transition-colors ${
                            isPrimary
                              ? "bg-surface-dark text-white hover:bg-signal"
                              : "border border-hairline-strong bg-paper/75 text-ink hover:border-ink hover:bg-surface-tint"
                          }`}
                        >
                          <span>{ctaLabel}</span>
                          <ArrowUpRight className="h-4 w-4 shrink-0" />
                        </AffiliateLink>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      <div className="mt-12 flex flex-col items-start justify-between gap-4 rounded-2xl border border-hairline bg-surface p-5 sm:flex-row sm:items-center sm:p-6">
        <div>
          <p className="font-display text-balance text-base font-bold text-ink">
            {t.stack.readyHeading}
          </p>
          <p className="mt-1 max-w-[54ch] text-pretty text-xs leading-relaxed text-ink-secondary">
            {t.stack.readyBody}
          </p>
        </div>
        <Link
          href="/#fresh-drops"
          className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg bg-surface-dark px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-signal whitespace-nowrap"
        >
          <span>{t.stack.browseDrops}</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
