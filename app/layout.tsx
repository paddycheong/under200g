import type { Metadata } from "next";
import {
  IBM_Plex_Sans,
  JetBrains_Mono,
  Space_Grotesk,
} from "next/font/google";
import Script from "next/script";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { LanguageProvider } from "@/components/LanguageProvider";
import { MascotBackdrop } from "@/components/MascotBackdrop";
import { getAllDrops } from "@/lib/drops";
import { CATEGORY_LABELS } from "@/lib/i18n";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE, SITE_URL } from "@/lib/site";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const ibmPlexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-plex-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} — ${SITE_TAGLINE}`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: `${SITE_NAME} — ${SITE_TAGLINE}`,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — ${SITE_TAGLINE}`,
    description: SITE_DESCRIPTION,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const gaId = process.env.NEXT_PUBLIC_GA_ID;
  const drops = getAllDrops();
  const quickSearchItems = drops.map((drop) => ({
    id: drop.id,
    slug: drop.slug,
    title: drop.title,
    localizedTitles: {
      es: drop.translations?.es?.title,
      zh: drop.translations?.zh?.title,
    },
    category: drop.category,
    weightGrams: drop.specs.weightGrams,
    estLandedCostUsd: drop.specs.estLandedCostUsd,
    estGrossMarginUsd: drop.specs.estGrossMarginUsd,
    searchText: [
      drop.title,
      drop.shortSummary,
      drop.category,
      CATEGORY_LABELS.es[drop.category],
      CATEGORY_LABELS.zh[drop.category],
      drop.saturation,
      ...drop.highlights,
      drop.translations?.es?.title ?? "",
      drop.translations?.es?.shortSummary ?? "",
      drop.translations?.zh?.title ?? "",
      drop.translations?.zh?.shortSummary ?? "",
    ]
      .join(" ")
      .toLowerCase(),
  }));
  const latestDropId = drops[0]?.id ?? "014";

  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${ibmPlexSans.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <meta
          name="impact-site-verification"
          {...({
            value: "97b19e4a-fa3b-48b5-a5bb-00e049545dc4",
          } as Record<string, string>)}
        />
      </head>
      <body className="relative flex min-h-screen flex-col bg-paper font-sans antialiased text-ink">
        {gaId ? (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                window.gtag = gtag;
                gtag('js', new Date());
                gtag('config', '${gaId}', { anonymize_ip: true });
              `}
            </Script>
          </>
        ) : null}

        <LanguageProvider>
          <MascotBackdrop />

          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-surface-dark focus:px-4 focus:py-2.5 focus:text-sm focus:font-medium focus:text-white"
          >
            Skip to main content
          </a>

          <Header
            quickSearchItems={quickSearchItems}
            latestDropId={latestDropId}
          />
          <main id="main-content" className="relative z-10 flex-1">
            {children}
          </main>
          <Footer latestDropId={latestDropId} />
        </LanguageProvider>
      </body>
    </html>
  );
}
