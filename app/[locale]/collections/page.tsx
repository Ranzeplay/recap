import { notoSans } from "@/app/fonts/sans";
import CollectionList from "@/components/collectionList";
import NavbarTitleSetter from "@/components/navbarTitleSetter";
import { type Locale, locales } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { getCollections } from "@/utils/filesystem";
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
  const title = `${dictionary.collectionsPage.title} - ${dictionary.common.brandFull}`;
  const description = "Browse yearly retrospectives by Ranzeplay";
  return {
    title,
    description,
    ...socialMetadata(
      getSocialImagePath(locale, "collections"),
      title,
      description,
    ),
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  const collections = await getCollections();
  const dictionary = await getDictionary(locale);

  return (
    <>
      <NavbarTitleSetter title={dictionary.collectionsPage.title} />
      <div className="container mx-auto mt-16 mb-8 px-4 md:px-12">
        <div className="flex flex-col gap-y-12">
          <h1
            className={`text-5xl font-bold ${notoSans.className} tracking-tight`}
          >
            {dictionary.collectionsPage.title}
          </h1>

          <div className="h-1 w-full bg-neutral-300 dark:bg-neutral-700"></div>

          <div className="ml-2">
            <CollectionList
              collections={collections}
              isTopLevel
              locale={locale}
            />
          </div>
        </div>
      </div>
    </>
  );
}
