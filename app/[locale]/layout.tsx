import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { notoSans } from "@/app/fonts/sans";
import Footer from "@/components/footer";
import Navbar, { NavbarProvider } from "@/components/navbar";
import { isLocale, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/getDictionary";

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
      <div
        lang={locale}
        className={`min-h-screen flex flex-col ${notoSans.variable}`}
      >
        <div className="font-navigation">
          <Navbar
            locale={locale}
            siteTitle={dictionary.common.brandFull}
            brandShort={dictionary.common.brandShort}
            labels={dictionary.navbar}
          />
        </div>
        <div
          className={`font-content flex-1 mt-12 sm:mt-14 flex flex-col *:grow *:flex-col *:flex ${notoSans.className}`}
        >
          {children}
        </div>
        <div className="font-content">
          <Footer
            locale={locale}
            brandName={dictionary.common.brandFull}
            copyrightLabel={dictionary.common.copyrightLabel}
            labels={dictionary.footer}
          />
        </div>
      </div>
    </NavbarProvider>
  );
}
