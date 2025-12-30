import { Noto_Sans } from "next/font/google";
import Link from "next/link";
import NavbarTitleSetter from "@/components/navbarTitleSetter";
import { type Locale, locales } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { buildLocalePath } from "@/lib/i18n/routing";
import { getCollectionYears } from "@/utils/filesystem";

const notoSans = Noto_Sans({
  subsets: ["latin"],
});

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function Home({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  const dictionary = await getDictionary(locale);
  const years = await getCollectionYears();
  years.sort((a, b) => Number(b) - Number(a));

  return (
    <main
      className={`${notoSans.className} flex flex-1 flex-col my-8 justify-center container px-4 md:px-6 lg:px-8 mx-auto -translate-y-12`}
    >
      <NavbarTitleSetter title={dictionary.common.brandFull} />
      <h2 className="mb-2 text-lg md:text-xl">
        {dictionary.home.welcomeHeading}
      </h2>
      <h1 className="mb-6 md:mb-8 text-3xl md:text-4xl lg:text-5xl font-bold">
        {dictionary.home.heroTitle}
      </h1>
      <div className="flex flex-row items-center gap-x-3 flex-wrap">
        {years.map((year) => (
          <Link
            key={year}
            href={buildLocalePath(locale, year)}
            className="btn btn-primary flex flex-row gap-x-2 items-center justify-center"
          >
            <span>{year}</span>
          </Link>
        ))}
      </div>
    </main>
  );
}
