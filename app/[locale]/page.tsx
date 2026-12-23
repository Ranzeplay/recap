import Link from "next/link";
import { notoSans } from "@/app/fonts/sans";
import NavbarTitleSetter from "@/components/navbarTitleSetter";
import { type Locale, locales } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { buildLocalePath } from "@/lib/i18n/routing";
import { getCollectionYears } from "@/utils/filesystem";
import { getSocialImagePath, socialMetadata } from "@/utils/social-metadata";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  const dictionary = await getDictionary(locale);
  const title = dictionary.common.brandFull;
  const description = "Yearly retrospective hub by Ranzeplay";

  return {
    title,
    description,
    ...socialMetadata(getSocialImagePath(locale, "home"), title, description),
  };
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
      className={`${notoSans.className} flex flex-1 flex-col my-6 sm:my-8 justify-center container px-4 sm:px-6 md:px-8 lg:px-12 mx-auto -translate-y-8 sm:-translate-y-12`}
    >
      <NavbarTitleSetter title={dictionary.common.brandFull} />
      <h2 className="mb-2 text-base sm:text-lg md:text-xl text-neutral-600 dark:text-neutral-400 animate-fade-in-up opacity-0">
        {dictionary.home.welcomeHeading}
      </h2>
      <h1 className="mb-4 sm:mb-6 md:mb-8 text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold leading-tight animate-fade-in-up opacity-0 animation-delay-100">
        {dictionary.home.heroTitle}
      </h1>
      <div className="flex flex-row items-center gap-2 sm:gap-x-3 flex-wrap animate-fade-in-up opacity-0 animation-delay-200">
        {years.map((year, index) => (
          <Link
            key={year}
            href={buildLocalePath(locale, year)}
            className="btn btn-primary flex flex-row gap-x-2 items-center justify-center hover-lift btn-press"
            style={{ animationDelay: `${300 + index * 100}ms` }}
          >
            <span>{year}</span>
          </Link>
        ))}
      </div>
    </main>
  );
}
