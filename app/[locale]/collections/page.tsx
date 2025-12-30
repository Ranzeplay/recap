import { Noto_Serif_SC } from "next/font/google";
import NavbarTitleSetter from "@/components/navbarTitleSetter";
import CollectionList from "@/components/collectionList";
import { getCollections } from "@/utils/filesystem";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { locales, type Locale } from "@/lib/i18n/config";

const notoSerif = Noto_Serif_SC({
  weight: ["400", "700"],
  subsets: ["latin"],
  display: "swap",
});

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
  return {
    title: `${dictionary.collectionsPage.title} - ${dictionary.common.brandFull}`,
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
          <h1 className={`text-5xl font-bold ${notoSerif.className}`}>
            {dictionary.collectionsPage.title}
          </h1>

          <div className="h-1 w-full bg-neutral-300"></div>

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
