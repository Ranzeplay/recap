import { Noto_Serif_SC } from "next/font/google";
import NavbarTitleSetter from "@/components/navbarTitleSetter";
import { type Locale, locales } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/getDictionary";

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
    title: `${dictionary.timelinePage.title} - ${dictionary.common.brandFull}`,
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  const dictionary = await getDictionary(locale);

  return (
    <>
      <NavbarTitleSetter title={dictionary.timelinePage.title} />
      <div className="container mx-auto mt-16 mb-8 px-4 md:px-12">
        <div className="flex flex-col gap-y-12">
          <h1 className={`text-5xl font-bold ${notoSerif.className}`}>
            {dictionary.timelinePage.title}
          </h1>

          <div className="h-1 w-full bg-neutral-300"></div>
        </div>
      </div>
    </>
  );
}
