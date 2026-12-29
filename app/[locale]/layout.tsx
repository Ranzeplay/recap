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
          className={`font-content relative isolate mx-auto mt-20 mb-8 flex min-h-[calc(100svh-15rem)] w-[calc(100%-1.5rem)] max-w-[88rem] flex-1 flex-col py-4 sm:mt-28 sm:mb-14 sm:w-[calc(100%-3rem)] *:grow *:flex-col *:flex print:m-0 print:w-full print:max-w-none print:p-0 ${notoSans.className}`}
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
