import type { Metadata } from "next";
import { geistMono, geistSans } from "@/app/fonts";
import FontReadyGate from "@/components/font-ready-gate";
import { ThemeProvider } from "@/components/theme-provider";
import { defaultLocale } from "@/lib/i18n/config";

import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL as string),
  title: "Ranzeplay's Recap",
  description: "Yearly retrospective hub by Ranzeplay",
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
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <FontReadyGate />
        <div className="font-content">
          <ThemeProvider>{children}</ThemeProvider>
        </div>
      </body>
    </html>
  );
}
