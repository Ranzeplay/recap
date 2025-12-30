import { Noto_Serif_SC } from "next/font/google";
import Link from "next/link";
import type { Locale } from "@/lib/i18n/config";
import { buildLocalePath } from "@/lib/i18n/routing";
import type { Collection } from "@/models/collection";

const notoSerif = Noto_Serif_SC({
  weight: ["400", "700"],
  subsets: ["latin"],
  display: "swap",
});

function CollectionList({
  collections,
  isTopLevel,
  locale,
}: {
  collections: Collection[];
  isTopLevel: boolean;
  locale: Locale;
}) {
  return (
    <ul className={isTopLevel ? "space-y-8" : "ml-2 space-y-4"}>
      {collections.map((collection) => (
        <li key={collection.slug} className="flex flex-col gap-y-2">
          <Link
            href={buildLocalePath(locale, collection.slug)}
            className={`font-semibold hover:underline w-fit ${isTopLevel ? `text-3xl ${notoSerif.className}` : "texLink"}`}
          >
            {collection.title}
          </Link>
          {collection.entries.length > 0 && (
            <ul className="ml-2 space-y-3 mt-2">
              {collection.entries.map((entry) => (
                <li key={entry.slug}>
                  <Link
                    href={buildLocalePath(locale, collection.slug, entry.slug)}
                    className="hover:underline hover:text-black text-neutral-700 w-fit transition-colors"
                  >
                    {entry.title}
                  </Link>
                  {"entries" in entry && entry.entries.length > 0 && (
                    <CollectionList
                      collections={[entry as Collection]}
                      isTopLevel={false}
                      locale={locale}
                    />
                  )}
                </li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ul>
  );
}

export default CollectionList;
