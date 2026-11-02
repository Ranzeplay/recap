import { Noto_Sans_SC } from "next/font/google";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import Footer from "@/components/footer";
import Navbar, { NavbarProvider } from "@/components/navbar";
import { isLocale, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/getDictionary";

const notoSans = Noto_Sans_SC({
  weight: ["400", "700"],
  subsets: ["latin"],
  display: "swap",
});

interface LayoutParams {
  locale: string;
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<LayoutParams>;
}) {
  const { locale: localeParam } = await params;
  const normalized = localeParam.toLowerCase();
  if (!isLocale(normalized)) {
    notFound();
  }
  const locale = normalized as Locale;
  const dictionary = await getDictionary(locale);

  return (
    <NavbarProvider>
      <div lang={locale} className="min-h-screen flex flex-col">
        <Navbar
          locale={locale}
          siteTitle={dictionary.common.brandFull}
          brandShort={dictionary.common.brandShort}
          labels={dictionary.navbar}
        />
        <div
          className={`flex-1 mt-12 sm:mt-14 flex flex-col *:grow *:flex-col *:flex ${notoSans.className}`}
        >
          {children}
        </div>
        <Footer
          brandName={dictionary.common.brandFull}
          copyrightLabel={dictionary.common.copyrightLabel}
          labels={dictionary.footer}
        />
      </div>
    </NavbarProvider>
  );
}
