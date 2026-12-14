"use client";

import Link from "next/link";
import { ArrowLeft, Radar } from "lucide-react";
import { SITE_EMAIL } from "@/lib/site";
import { useLanguage } from "./LanguageProvider";

export function DisclosurePageView() {
  const { t } = useLanguage();

  return (
    <article className="relative z-10 mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="font-display text-3xl font-bold tracking-[-0.02em] text-ink">
        {t.legal.disclosureTitle}
      </h1>
      <p className="mt-2 font-mono text-xs text-ink-muted">
        {t.legal.lastUpdated}
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-ink-secondary">
        <div className="rounded-xl border border-hairline bg-surface p-5">
          <p className="font-semibold text-ink">{t.legal.summaryLabel}</p>
          <p className="mt-1.5 max-w-[62ch] text-pretty">
            {t.footer.affiliateShort}
          </p>
        </div>

        {t.legal.disclosureSections.map((sec) => (
          <section key={sec.title} className="max-w-[66ch] space-y-2">
            <h2 className="font-display text-base font-bold text-ink">
              {sec.title}
            </h2>
            {sec.paragraphs.map((p) => (
              <p key={p} className="text-pretty">
                {p}
              </p>
            ))}
          </section>
        ))}
      </div>

      <div className="mt-10 border-t border-hairline pt-6 text-xs text-ink-muted">
        {t.legal.seeAlso}{" "}
        <Link
          href="/terms"
          className="font-semibold text-ink underline underline-offset-4 hover:text-signal-text"
        >
          {t.footer.termsOfUse}
        </Link>{" "}
        ·{" "}
        <Link
          href="/privacy"
          className="font-semibold text-ink underline underline-offset-4 hover:text-signal-text"
        >
          {t.footer.privacyPolicy}
        </Link>
      </div>
    </article>
  );
}

export function PrivacyPageView() {
  const { t } = useLanguage();

  return (
    <article className="relative z-10 mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="font-display text-3xl font-bold tracking-[-0.02em] text-ink">
        {t.legal.privacyTitle}
      </h1>
      <p className="mt-2 font-mono text-xs text-ink-muted">
        {t.legal.lastUpdated}
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-ink-secondary">
        <section className="max-w-[56ch] space-y-2">
          <h2 className="font-display text-base font-bold text-ink">
            1. {t.legal.privacyTitle}
          </h2>
          <p className="text-pretty">{t.legal.privacyIntro}</p>
          <ul className="list-disc space-y-1.5 pl-5">
            {t.legal.privacyList.map((item) => (
              <li key={item.lead}>
                <strong className="text-ink">{item.lead}</strong> {item.body}
              </li>
            ))}
          </ul>
        </section>

        {t.legal.privacySections.map((sec, idx) => (
          <section key={sec.title} className="max-w-[56ch] space-y-2">
            <h2 className="font-display text-base font-bold text-ink">
              {sec.title}
            </h2>
            <p className="text-pretty">
              {sec.body}
              {idx === t.legal.privacySections.length - 1 ? (
                <>
                  {" "}
                  <a
                    href={`mailto:${SITE_EMAIL}`}
                    className="font-mono font-semibold text-ink underline underline-offset-4 hover:text-signal-text"
                  >
                    {SITE_EMAIL}
                  </a>
                </>
              ) : null}
            </p>
          </section>
        ))}
      </div>

      <div className="mt-10 flex flex-wrap items-center gap-x-2 border-t border-hairline pt-6 text-xs text-ink-muted">
        <span>{t.legal.seeAlso}</span>
        <Link
          href="/disclosure"
          className="inline-flex min-h-11 items-center font-semibold text-ink underline underline-offset-4 hover:text-signal-text sm:min-h-9"
        >
          {t.footer.ftcDisclosure}
        </Link>
        <span aria-hidden="true">·</span>
        <Link
          href="/terms"
          className="inline-flex min-h-11 items-center font-semibold text-ink underline underline-offset-4 hover:text-signal-text sm:min-h-9"
        >
          {t.footer.termsOfUse}
        </Link>
      </div>
    </article>
  );
}

export function TermsPageView() {
  const { t } = useLanguage();

  return (
    <article className="relative z-10 mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="font-display text-3xl font-bold tracking-[-0.02em] text-ink">
        {t.legal.termsTitle}
      </h1>
      <p className="mt-2 font-mono text-xs text-ink-muted">
        {t.legal.lastUpdated}
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-ink-secondary">
        <div className="rounded-xl border border-hairline bg-surface p-5">
          <p className="font-semibold text-ink">{t.legal.noFulfillmentNotice}</p>
          <p className="mt-1.5 max-w-[62ch] text-pretty">
            {t.footer.noFulfillment}
          </p>
        </div>

        {t.legal.termsSections.map((sec) => (
          <section key={sec.title} className="max-w-[66ch] space-y-2">
            <h2 className="font-display text-base font-bold text-ink">
              {sec.title}
            </h2>
            <p className="text-pretty">{sec.body}</p>
          </section>
        ))}
      </div>

      <div className="mt-10 border-t border-hairline pt-6 text-xs text-ink-muted">
        {t.legal.seeAlso}{" "}
        <Link
          href="/disclosure"
          className="font-semibold text-ink underline underline-offset-4 hover:text-signal-text"
        >
          {t.footer.ftcDisclosure}
        </Link>{" "}
        ·{" "}
        <Link
          href="/privacy"
          className="font-semibold text-ink underline underline-offset-4 hover:text-signal-text"
        >
          {t.footer.privacyPolicy}
        </Link>
      </div>
    </article>
  );
}

export function NotFoundView({ latestId }: { latestId: string }) {
  const { t } = useLanguage();

  return (
    <section className="relative z-10 mx-auto flex max-w-2xl flex-col items-center px-4 py-24 text-center sm:px-6">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-hairline-strong bg-surface text-signal-text">
        <Radar className="h-5 w-5" aria-hidden="true" />
      </div>
      <h1 className="mt-5 font-display text-balance text-2xl font-bold tracking-tight text-ink sm:text-3xl">
        {t.notFound.title}
      </h1>
      <p className="mt-3 max-w-[44ch] text-pretty text-sm leading-relaxed text-ink-secondary">
        {t.notFound.bodyPrefix}{" "}
        <Link
          href={`/${latestId}`}
          className="font-mono font-semibold text-signal-text underline underline-offset-4"
        >
          /{latestId}
        </Link>
        {t.notFound.bodySuffix}
      </p>
      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/#fresh-drops"
          className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-surface-dark px-4 py-2.5 text-sm font-semibold text-white hover:bg-signal"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t.notFound.browseDrops}</span>
        </Link>
        <Link
          href="/stack"
          className="inline-flex min-h-11 items-center rounded-lg border border-hairline-strong bg-surface px-4 py-2.5 text-sm font-semibold text-ink hover:border-ink"
        >
          {t.notFound.viewStack}
        </Link>
      </div>
    </section>
  );
}
