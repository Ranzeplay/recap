import { defaultLocale, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/getDictionary";

export default async function LocaleNotFound({
  params,
}: {
  params?: { locale?: Locale };
}) {
  const locale = params?.locale ?? defaultLocale;
  const dictionary = await getDictionary(locale);

  return (
    <div className="flex flex-col justify-center flex-1 h-full">
      <p className="mx-auto text-center">{dictionary.notFound.message}</p>
    </div>
  );
}
