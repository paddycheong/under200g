"use client";

import Link from "next/link";
import { SITE_EMAIL, SITE_NAME } from "@/lib/site";
import { useLanguage } from "./LanguageProvider";
import { MobileDockSpacer } from "./MobileDockSpacer";

interface FooterProps {
  latestDropId: string;
}

export function Footer({ latestDropId }: FooterProps) {
  const { t } = useLanguage();
  const year = new Date().getFullYear();

  return (
    <footer className="relative z-10 border-t border-hairline bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Brand Summary */}
          <div className="md:col-span-5">
            <Link
              href="/"
              className="inline-flex min-h-11 items-center gap-2.5 md:min-h-9"
            >
              <span className="flex h-8 w-11 items-center justify-center rounded-md bg-surface-dark font-mono text-xs font-bold text-[#FFFDF9]">
                &lt;200
              </span>
              <span className="font-display text-base font-bold tracking-tight text-ink">
                {SITE_NAME}
              </span>
            </Link>
            <p className="mt-3 max-w-[44ch] text-pretty text-sm leading-relaxed text-ink-secondary">
              {t.footer.summary}
            </p>
            <p className="mt-3 text-pretty font-mono text-xs text-ink-muted">
              {t.footer.tagline}
            </p>
          </div>

          {/* Navigation */}
          <div className="md:col-span-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-ink">
              {t.footer.radarHeading}
            </h2>
            <ul className="mt-3 space-y-1 text-sm text-ink-secondary">
              <li>
                <Link
                  href="/#fresh-drops"
                  className="inline-flex min-h-11 items-center hover:text-ink hover:underline underline-offset-4 md:min-h-9"
                >
                  {t.footer.freshDropsDirectory}
                </Link>
              </li>
              <li>
                <Link
                  href="/stack"
                  className="inline-flex min-h-11 items-center hover:text-ink hover:underline underline-offset-4 md:min-h-9"
                >
                  {t.footer.sourcingStack}
                </Link>
              </li>
              <li>
                <Link
                  href="/#weekly-radar"
                  className="inline-flex min-h-11 items-center hover:text-ink hover:underline underline-offset-4 md:min-h-9"
                >
                  {t.footer.fridayWeeklyRadar}
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="inline-flex min-h-11 items-center hover:text-ink hover:underline underline-offset-4 md:min-h-9"
                >
                  {t.footer.methodologyAbout}
                </Link>
              </li>
            </ul>
          </div>

          {/* Compliance */}
          <div className="md:col-span-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-ink">
              {t.footer.complianceHeading}
            </h2>
            <ul className="mt-3 space-y-1 text-sm text-ink-secondary">
              <li>
                <Link
                  href="/disclosure"
                  className="inline-flex min-h-11 items-center hover:text-ink hover:underline underline-offset-4 md:min-h-9"
                >
                  {t.footer.ftcDisclosure}
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy"
                  className="inline-flex min-h-11 items-center hover:text-ink hover:underline underline-offset-4 md:min-h-9"
                >
                  {t.footer.privacyPolicy}
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="inline-flex min-h-11 items-center hover:text-ink hover:underline underline-offset-4 md:min-h-9"
                >
                  {t.footer.termsOfUse}
                </Link>
              </li>
              <li>
                <a
                  href={`mailto:${SITE_EMAIL}`}
                  className="inline-flex min-h-11 items-center font-mono text-xs text-ink-secondary hover:text-ink hover:underline underline-offset-4 md:min-h-9"
                >
                  {SITE_EMAIL}
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Disclaimers */}
        <div className="mt-10 grid gap-8 border-t border-hairline pt-8 md:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-ink">
              {t.footer.affiliateDisclosureTitle}
            </p>
            <p className="mt-2 max-w-[54ch] text-pretty text-xs leading-relaxed text-ink-secondary">
              {t.footer.affiliateShort}{" "}
              <Link
                href="/disclosure"
                className="whitespace-nowrap font-semibold text-ink underline decoration-hairline-strong underline-offset-4 hover:text-signal-text"
              >
                {t.footer.readFullDisclosure}
              </Link>
              .
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-ink">
              {t.footer.noFulfillmentTitle}
            </p>
            <p className="mt-2 max-w-[54ch] text-pretty text-xs leading-relaxed text-ink-secondary">
              {t.footer.noFulfillment}
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-2 border-t border-hairline pt-6 text-xs text-ink-muted sm:flex-row sm:items-center">
          <p>
            © {year} {SITE_NAME}. {t.footer.allRightsReserved}
          </p>
          <p className="font-mono">
            {t.footer.directLinkPrefix}{" "}
            <Link
              href={`/${latestDropId}`}
              className="font-semibold text-ink underline decoration-hairline-strong underline-offset-4 hover:text-signal-text"
            >
              /{latestDropId}
            </Link>
          </p>
        </div>
        <MobileDockSpacer />
      </div>
    </footer>
  );
}
