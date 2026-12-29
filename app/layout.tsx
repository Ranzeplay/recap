import type { Metadata } from "next";
import Script from "next/script";
import { geistMono, geistSans } from "@/app/fonts";
import DeferredGoogleAnalytics from "@/components/deferredGoogleAnalytics";
import FontReadyGate from "@/components/font-ready-gate";
import PaperBackground from "@/components/paperBackground";
import { ThemeProvider } from "@/components/theme-provider";
import { defaultLocale } from "@/lib/i18n/config";
import { socialMetadata } from "@/utils/social-metadata";

import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL as string),
  title: "Ranzeplay's Recap",
  description: "Yearly retrospective hub by Ranzeplay",
  ...socialMetadata(
    "/social/default.png",
    "Ranzeplay's Recap",
    "Yearly retrospective hub by Ranzeplay",
  ),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang={defaultLocale}
      suppressHydrationWarning
      data-scroll-direction="up"
    >
      <body
        className={`${geistSans.variable} ${geistMono.variable} isolate min-h-svh overflow-x-clip bg-paper text-neutral-900 antialiased dark:text-neutral-100 print:bg-white`}
      >
        <Script
          id="initial-theme"
          strategy="beforeInteractive"
        >{`try { var theme; try { theme = localStorage.getItem('theme'); } catch (_) {} var dark = theme === 'dark' || (theme !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches); document.documentElement.classList.toggle('dark', dark); document.documentElement.style.colorScheme = dark ? 'dark' : 'light'; } catch (_) {}`}</Script>
        <noscript>
          <style>{`.font-content, .font-navigation { visibility: visible !important; } .font-loading-shell { display: none !important; }`}</style>
        </noscript>
        <FontReadyGate />
        <ThemeProvider>
          <PaperBackground />
          {children}
        </ThemeProvider>
      </body>
      {process.env.NEXT_PUBLIC_GA_ID && (
        <DeferredGoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_ID} />
      )}
    </html>
  );
}
