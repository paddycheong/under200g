"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  ArrowUpDown,
  ChevronDown,
  Magnet,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import {
  CATEGORY_LABELS,
  SORT_LABELS,
  getLocalizedDrop,
} from "@/lib/i18n";
import {
  DROP_CATEGORIES,
  type DropCategory,
  type DropProduct,
  type SortOption,
} from "@/lib/types";
import { useLanguage } from "./LanguageProvider";
import { SaturationBadge } from "./SaturationBadge";
import { WeightGauge } from "./WeightGauge";

interface DropsDirectoryProps {
  drops: DropProduct[];
}

const VALID_SORTS = new Set<SortOption>([
  "newest",
  "highest-margin",
  "lowest-cost",
  "lightest",
]);

export function DropsDirectory({ drops }: DropsDirectoryProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { locale, t } = useLanguage();

  const urlQuery = searchParams.get("q") ?? "";
  const rawCat = searchParams.get("cat");
  const selectedCategory: DropCategory | "ALL" =
    rawCat && DROP_CATEGORIES.includes(rawCat as DropCategory)
      ? (rawCat as DropCategory)
      : "ALL";
  const rawSort = searchParams.get("sort");
  const sortBy: SortOption =
    rawSort && VALID_SORTS.has(rawSort as SortOption)
      ? (rawSort as SortOption)
      : "newest";

  const [query, setQuery] = useState(urlQuery);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const lastPushedQueryRef = useRef(urlQuery);
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const sortLabels = SORT_LABELS[locale];
  const categoryLabels = CATEGORY_LABELS[locale];

  const pushUrl = useCallback(
    (
      nextQuery: string,
      nextCategory: DropCategory | "ALL",
      nextSort: SortOption
    ) => {
      const trimmed = nextQuery.trim();
      const params = new URLSearchParams();
      if (trimmed) params.set("q", trimmed);
      if (nextCategory !== "ALL") params.set("cat", nextCategory);
      if (nextSort !== "newest") params.set("sort", nextSort);

      const qs = params.toString();
      const nextUrl = qs ? `${pathname}?${qs}` : pathname;
      const currentQs = searchParams.toString();
      const currentUrl = currentQs ? `${pathname}?${currentQs}` : pathname;

      lastPushedQueryRef.current = trimmed;
      if (nextUrl !== currentUrl) {
        router.replace(nextUrl, { scroll: false });
      }
    },
    [pathname, router, searchParams]
  );

  useEffect(() => {
    if (urlQuery === lastPushedQueryRef.current) {
      return;
    }
    lastPushedQueryRef.current = urlQuery;
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    setQuery(urlQuery);
  }, [urlQuery]);

  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  const handleQueryChange = (value: string) => {
    setQuery(value);
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    debounceTimerRef.current = setTimeout(() => {
      pushUrl(value, selectedCategory, sortBy);
      debounceTimerRef.current = null;
    }, 220);
  };

  const handleClearQuery = () => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    setQuery("");
    pushUrl("", selectedCategory, sortBy);
  };

  const handleCategoryChange = (nextCategory: DropCategory | "ALL") => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    pushUrl(query, nextCategory, sortBy);
  };

  const handleSortChange = (nextSort: SortOption) => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    pushUrl(query, selectedCategory, nextSort);
  };

  const handleResetAll = () => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    setQuery("");
    pushUrl("", "ALL", "newest");
  };

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { ALL: drops.length };
    for (const cat of DROP_CATEGORIES) {
      counts[cat] = drops.filter((d) => d.category === cat).length;
    }
    return counts;
  }, [drops]);

  const activeCategories = useMemo(
    () => DROP_CATEGORIES.filter((cat) => (categoryCounts[cat] ?? 0) > 0),
    [categoryCounts]
  );

  const normalizedQuery = query.trim().toLowerCase();
  const numericQuery = normalizedQuery.replace(/^#/, "");

  const exactIdMatch = useMemo(() => {
    if (!/^\d{1,4}$/.test(numericQuery)) {
      return null;
    }
    const targetNum = Number.parseInt(numericQuery, 10);
    return (
      drops.find((d) => Number.parseInt(d.id, 10) === targetNum) ?? null
    );
  }, [drops, numericQuery]);

  const filteredDrops = useMemo(() => {
    const matches = drops.filter((drop) => {
      if (selectedCategory !== "ALL" && drop.category !== selectedCategory) {
        return false;
      }

      if (!normalizedQuery) {
        return true;
      }

      const idMatches =
        drop.id.toLowerCase().includes(numericQuery) ||
        `#${drop.id}`.toLowerCase().includes(normalizedQuery) ||
        (/^\d+$/.test(numericQuery) &&
          Number.parseInt(drop.id, 10) === Number.parseInt(numericQuery, 10));

      if (idMatches) {
        return true;
      }

      const localizedEs = drop.translations?.es;
      const localizedZh = drop.translations?.zh;
      const haystack = [
        drop.title,
        drop.shortSummary,
        drop.category,
        CATEGORY_LABELS.es[drop.category],
        CATEGORY_LABELS.zh[drop.category],
        drop.saturation,
        ...drop.highlights,
        localizedEs?.title ?? "",
        localizedEs?.shortSummary ?? "",
        ...(localizedEs?.highlights ?? []),
        localizedZh?.title ?? "",
        localizedZh?.shortSummary ?? "",
        ...(localizedZh?.highlights ?? []),
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(normalizedQuery);
    });

    const sorted = [...matches];
    sorted.sort((a, b) => {
      switch (sortBy) {
        case "highest-margin":
          return b.specs.estGrossMarginUsd - a.specs.estGrossMarginUsd;
        case "lowest-cost":
          return a.specs.estLandedCostUsd - b.specs.estLandedCostUsd;
        case "lightest":
          return a.specs.weightGrams - b.specs.weightGrams;
        case "newest":
        default: {
          const timeDiff =
            new Date(b.publishedAt).getTime() -
            new Date(a.publishedAt).getTime();
          if (timeDiff !== 0) return timeDiff;
          return Number(b.id) - Number(a.id);
        }
      }
    });

    return sorted;
  }, [drops, selectedCategory, normalizedQuery, numericQuery, sortBy]);

  const activeFilterCount =
    (normalizedQuery ? 1 : 0) +
    (selectedCategory !== "ALL" ? 1 : 0) +
    (sortBy !== "newest" ? 1 : 0);
  const hasActiveFilters = activeFilterCount > 0;

  const gridColsClass =
    filteredDrops.length === 1
      ? "grid-cols-1 max-w-xl"
      : filteredDrops.length === 2
      ? "grid-cols-1 md:grid-cols-2"
      : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3";

  const showingLabel = t.directory.showingOfLiveDrops
    .replace("{shown}", String(filteredDrops.length))
    .replace("{total}", String(drops.length));

  return (
    <section
      id="fresh-drops"
      className="relative z-10 mx-auto max-w-6xl scroll-mt-20 px-4 py-4 sm:px-6 sm:py-10"
    >
      {/* Mobile Compact 1-Line Filter Bar */}
      <div className="md:hidden">
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="font-mono text-xs font-semibold text-ink tabular-nums"
              aria-live="polite"
            >
              {filteredDrops.length}/{drops.length} {t.directory.ofLiveDrops}
            </span>
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={handleResetAll}
                className="inline-flex min-h-11 items-center rounded-md border border-hairline-strong bg-surface px-3 text-xs font-semibold text-signal-text cursor-pointer"
              >
                {t.directory.reset}
              </button>
            ) : null}
          </div>

          <button
            type="button"
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
            aria-expanded={mobileFiltersOpen}
            aria-controls="directory-filter-panel"
            className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-lg border border-hairline-strong bg-surface px-3 text-xs font-semibold text-ink transition-colors hover:border-ink cursor-pointer"
          >
            <SlidersHorizontal
              className="h-3.5 w-3.5 text-ink-secondary"
              aria-hidden="true"
            />
            <span>{t.directory.filterAndSort}</span>
            {activeFilterCount > 0 ? (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-signal px-1.5 font-mono text-xs font-bold text-white tabular-nums">
                {activeFilterCount}
              </span>
            ) : null}
          </button>
        </div>

        <p className="mt-1.5 text-pretty text-xs text-ink-muted">
          {t.directory.untappedShortNote}
        </p>
      </div>

      {/* Unified Search, Sort & Category Control Bar */}
      <div
        id="directory-filter-panel"
        className={`${
          mobileFiltersOpen ? "mt-3 block" : "hidden"
        } rounded-2xl border border-hairline bg-surface p-4 md:block`}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              id="drop-search"
              type="text"
              value={query}
              onChange={(e) => handleQueryChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && exactIdMatch) {
                  e.preventDefault();
                  router.push(`/drops/${exactIdMatch.slug}`);
                }
              }}
              placeholder={t.directory.searchPlaceholder}
              aria-label={t.directory.searchAria}
              className="h-11 w-full rounded-lg border border-hairline-strong bg-paper/60 pl-10 pr-11 text-sm text-ink placeholder:text-ink-muted transition-colors focus:border-ink focus:bg-surface"
            />
            {query ? (
              <button
                type="button"
                onClick={handleClearQuery}
                aria-label={t.directory.clearSearchAria}
                className="absolute right-0.5 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-md text-ink-secondary hover:bg-surface-tint hover:text-ink cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            ) : null}
          </div>

          {/* Sort Select */}
          <div className="relative sm:w-60">
            <ArrowUpDown className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <select
              value={sortBy}
              onChange={(e) => handleSortChange(e.target.value as SortOption)}
              aria-label={t.directory.sortAria}
              className="h-11 w-full appearance-none rounded-lg border border-hairline-strong bg-surface pl-10 pr-9 text-xs font-semibold text-ink transition-colors hover:border-ink cursor-pointer"
            >
              {(Object.keys(sortLabels) as SortOption[]).map((opt) => (
                <option key={opt} value={opt}>
                  {sortLabels[opt]}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
              aria-hidden="true"
            />
          </div>
        </div>

        {/* Active Category Filter Group */}
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-3.5">
          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Filter drops by category"
          >
            <button
              type="button"
              aria-pressed={selectedCategory === "ALL"}
              onClick={() => handleCategoryChange("ALL")}
              className={`inline-flex min-h-11 md:min-h-10 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                selectedCategory === "ALL"
                  ? "border-surface-dark bg-surface-dark text-white"
                  : "border-hairline-strong bg-surface text-ink-secondary hover:border-ink hover:text-ink"
              }`}
            >
              <span>{t.directory.allDrops}</span>
              <span
                className={`font-mono text-xs tabular-nums ${
                  selectedCategory === "ALL" ? "text-[#D9D2C4]" : "text-ink-muted"
                }`}
              >
                {categoryCounts.ALL}
              </span>
            </button>

            {activeCategories.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleCategoryChange(category)}
                  className={`inline-flex min-h-11 md:min-h-10 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? "border-surface-dark bg-surface-dark text-white"
                      : "border-hairline-strong bg-surface text-ink-secondary hover:border-ink hover:text-ink"
                  }`}
                >
                  <span>{categoryLabels[category]}</span>
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      active ? "text-[#D9D2C4]" : "text-ink-muted"
                    }`}
                  >
                    {categoryCounts[category]}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-ink-muted">
            <span className="font-mono tabular-nums" aria-live="polite">
              {showingLabel}
            </span>
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={handleResetAll}
                className="inline-flex min-h-8 items-center rounded-md border border-hairline-strong bg-surface px-2.5 text-xs font-semibold text-ink transition-colors hover:border-ink hover:text-signal-text cursor-pointer"
              >
                {t.directory.reset}
              </button>
            ) : null}
            <span>{t.directory.untappedDesktopNote}</span>
            <span className="hidden lg:inline">
              {t.directory.retiredDesktopNote}
            </span>
          </div>
        </div>

        {/* Exact Drop #ID Quick-Jump Banner */}
        {exactIdMatch ? (
          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-jade-tint px-3.5 py-2.5 text-xs text-ink">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 shrink-0 text-jade" />
              <span>
                {t.directory.exactMatch}{" "}
                <strong className="font-mono text-jade">
                  #{exactIdMatch.id}
                </strong>{" "}
                {getLocalizedDrop(exactIdMatch, locale).title}{" "}
                {t.directory.pressEnter}
              </span>
            </div>
            <Link
              href={`/drops/${exactIdMatch.slug}`}
              className="inline-flex items-center gap-1 font-semibold text-jade underline decoration-jade/40 underline-offset-4 hover:text-ink"
            >
              {t.directory.openTeardown}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : null}
      </div>

      {/* Product Specimen Cards Grid */}
      {filteredDrops.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-hairline bg-surface px-6 py-12 text-center">
          <p className="break-words font-display text-base font-semibold text-ink">
            {query.trim()
              ? t.directory.noMatchesQuery.replace("{query}", query.trim())
              : t.directory.noMatchesCat.replace(
                  "{cat}",
                  selectedCategory === "ALL"
                    ? t.directory.allDrops
                    : categoryLabels[selectedCategory]
                )}
          </p>
          <p className="mx-auto mt-1.5 max-w-[46ch] text-pretty text-sm text-ink-secondary">
            {t.directory.noMatchesHint}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={handleResetAll}
              className="inline-flex min-h-11 items-center rounded-lg bg-surface-dark px-4 text-xs font-semibold text-white hover:bg-signal cursor-pointer"
            >
              {t.directory.resetFilters}
            </button>
            {drops.slice(0, 2).map((item) => (
              <Link
                key={item.id}
                href={`/drops/${item.slug}`}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-hairline-strong bg-surface px-3.5 text-xs font-semibold text-ink hover:border-ink"
              >
                <span className="font-mono text-signal-text">#{item.id}</span>
                <span>{getLocalizedDrop(item, locale).title}</span>
              </Link>
            ))}
          </div>
        </div>
      ) : (
        <div className={`mt-4 grid gap-6 md:mt-6 ${gridColsClass}`}>
          {filteredDrops.map((drop, index) => {
            const loc = getLocalizedDrop(drop, locale);
            const isUnderFive = drop.specs.estLandedCostUsd <= 5;
            const isTwentyPlusProfit = drop.specs.estGrossMarginUsd >= 20;
            const grossMarginPct = Math.round(
              (drop.specs.estGrossMarginUsd /
                drop.specs.recommendedBundlePriceUsd) *
                100
            );
            const displayHighlight =
              loc.highlights.find(
                (item) =>
                  !(
                    isTwentyPlusProfit &&
                    /margin|profit|margen|毛利/i.test(item)
                  )
              ) ?? null;

            return (
              <article
                key={drop.id}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-hairline bg-surface transition-colors hover:border-ink focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-signal"
              >
                {/* Specimen Header Strip ABOVE the photo */}
                <div className="flex items-center justify-between gap-2 border-b border-hairline bg-paper/55 px-4 py-2.5">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-surface-dark px-2 py-0.5 font-mono text-xs font-bold text-[#FFFDF9] tabular-nums">
                      #{drop.id}
                    </span>
                    <span className="text-xs font-semibold text-ink-secondary">
                      {categoryLabels[drop.category]}
                    </span>
                  </div>
                  <SaturationBadge level={drop.saturation} />
                </div>

                {/* Clean 4:3 Product Photography */}
                <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-hairline bg-surface-tint">
                  <Image
                    src={drop.imageUrl}
                    alt={loc.title}
                    fill
                    loading={index < 2 ? "eager" : "lazy"}
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                </div>

                {/* Card Body */}
                <div className="flex flex-1 flex-col p-5">
                  <h2 className="font-display text-balance text-lg font-bold tracking-tight text-ink group-hover:text-signal-text transition-colors">
                    <Link
                      href={`/drops/${drop.slug}`}
                      className="after:absolute after:inset-0 focus-visible:outline-none"
                    >
                      {loc.title}
                    </Link>
                  </h2>

                  <p className="mt-2 line-clamp-2 text-pretty text-sm leading-relaxed text-ink-secondary">
                    {loc.shortSummary}
                  </p>

                  {/* Signature 200g Weight Budget Gauge */}
                  <div className="mt-4">
                    <WeightGauge
                      weightGrams={drop.specs.weightGrams}
                      bundlePackSize={drop.specs.bundlePackSize}
                      bundleWeightGrams={drop.specs.bundleWeightGrams}
                      compact
                    />
                  </div>

                  {/* Exception / Signal Micro-Flags */}
                  <div className="mt-3.5 flex flex-wrap items-center gap-2">
                    {isUnderFive ? (
                      <span className="inline-flex items-center rounded-md bg-jade-tint px-2.5 py-0.5 text-xs font-semibold text-jade">
                        {t.directory.under5Landed}
                      </span>
                    ) : isTwentyPlusProfit ? (
                      <span className="inline-flex items-center rounded-md bg-jade-tint px-2.5 py-0.5 text-xs font-semibold text-jade">
                        {t.directory.twentyPlusProfit}
                      </span>
                    ) : null}

                    {drop.specs.hasMagnet ? (
                      <span className="inline-flex items-center gap-1 rounded-md bg-amber-tint px-2.5 py-0.5 text-xs font-semibold text-amber-ink">
                        <Magnet className="h-3.5 w-3.5" aria-hidden="true" />
                        {t.directory.smallMagnet}
                      </span>
                    ) : null}

                    {displayHighlight ? (
                      <span className="text-xs font-medium text-ink-muted">
                        {isUnderFive || isTwentyPlusProfit || drop.specs.hasMagnet
                          ? "· "
                          : ""}
                        {displayHighlight}
                      </span>
                    ) : null}
                  </div>

                  {/* Flat Hairline Unit Economics Ledger */}
                  <div className="mt-5 grid grid-cols-3 divide-x divide-hairline border-y border-hairline py-3 text-left">
                    <div className="pr-2">
                      <p className="text-xs font-medium text-ink-muted">
                        {t.directory.landed}
                      </p>
                      <p className="mt-0.5 font-mono text-sm font-bold text-ink tabular-nums">
                        ${drop.specs.estLandedCostUsd.toFixed(2)}
                      </p>
                    </div>
                    <div className="px-3">
                      <p className="text-xs font-medium text-ink-muted">
                        {drop.specs.bundlePackSize}x {t.directory.bundle}
                      </p>
                      <p className="mt-0.5 font-mono text-sm font-bold text-ink tabular-nums">
                        ${drop.specs.recommendedBundlePriceUsd.toFixed(2)}
                      </p>
                    </div>
                    <div className="pl-3">
                      <p className="text-xs font-medium text-ink-muted">
                        {t.directory.margin} ({grossMarginPct}%)
                      </p>
                      <p className="mt-0.5 font-mono text-sm font-bold text-jade tabular-nums">
                        +${drop.specs.estGrossMarginUsd.toFixed(2)}
                      </p>
                    </div>
                  </div>

                  <div
                    className="mt-4 flex items-center justify-between text-xs font-semibold text-ink group-hover:text-signal-text"
                    aria-hidden="true"
                  >
                    <span>{t.directory.readTeardownCta}</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
