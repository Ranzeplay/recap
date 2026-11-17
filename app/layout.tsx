import type { Metadata } from "next";
import Script from "next/script";
import { geistMono, geistSans } from "@/app/fonts";
import { ThemeProvider } from "@/components/theme-provider";
import { defaultLocale } from "@/lib/i18n/config";

import "./globals.css";

export const metadata: Metadata = {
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
        <Script id="theme-init" strategy="beforeInteractive">{`(() => {
  const theme = localStorage.getItem("theme");
  const isDark = theme === "dark" || (theme !== "light" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", isDark);
  document.documentElement.style.colorScheme = isDark ? "dark" : "light";
  document.fonts.addEventListener("loading", () => document.documentElement.classList.remove("fonts-ready"));
  document.fonts.addEventListener("loadingdone", () => document.documentElement.classList.add("fonts-ready"));
  document.fonts.ready.then(() => document.documentElement.classList.add("fonts-ready"));
})()`}</Script>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
