"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2, Globe2, ShieldCheck } from "lucide-react";
import { SITE_NAME } from "@/lib/site";
import { useLanguage } from "./LanguageProvider";

export function AboutPageView() {
  const { t } = useLanguage();

  return (
    <article className="relative z-10 mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="font-display text-balance text-3xl font-bold tracking-[-0.025em] text-ink sm:text-4xl">
        {t.about.title}
      </h1>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-ink-secondary sm:text-base">
        <p className="max-w-[56ch] text-pretty">{t.about.p1}</p>
        <p className="max-w-[56ch] text-pretty">
          <strong className="text-ink">{SITE_NAME}</strong> {t.about.p2Prefix}
        </p>

        <section className="rounded-2xl border border-hairline bg-surface p-6">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-jade" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-ink">
              {t.about.standardHeading}
            </h2>
          </div>
          <ul className="mt-4 space-y-3 text-sm text-ink-secondary">
            {t.about.standards.map((item) => (
              <li key={item.lead} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-jade" />
                <span className="max-w-[58ch]">
                  <strong className="text-ink">{item.lead}</strong> {item.body}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border border-hairline bg-surface-tint/65 p-6">
          <div className="flex items-center gap-2">
            <Globe2 className="h-5 w-5 text-ink" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-ink">
              {t.about.freeHeading}
            </h2>
          </div>
          <p className="mt-2.5 max-w-[56ch] text-pretty text-sm text-ink-secondary">
            {t.about.freeBodyPrefix}{" "}
            <Link
              href="/disclosure"
              className="font-semibold text-ink underline decoration-hairline-strong underline-offset-4 hover:text-signal-text"
            >
              {t.about.ftcDisclosure}
            </Link>
            .
          </p>
        </section>
      </div>

      <div className="mt-10 flex flex-wrap items-center gap-3">
        <Link
          href="/#fresh-drops"
          className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-surface-dark px-4 py-2.5 text-sm font-semibold text-white hover:bg-signal"
        >
          <span>{t.about.browseDrops}</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
        <Link
          href="/stack"
          className="inline-flex min-h-11 items-center rounded-lg border border-hairline-strong bg-surface px-4 py-2.5 text-sm font-semibold text-ink hover:border-ink"
        >
          {t.about.exploreStack}
        </Link>
      </div>
    </article>
  );
}
