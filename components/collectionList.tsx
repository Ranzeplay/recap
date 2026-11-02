import { Noto_Serif_SC } from "next/font/google";
import Link from "next/link";
import type { Locale } from "@/lib/i18n/config";
import { buildLocalePath } from "@/lib/i18n/routing";
import type { Collection } from "@/models/collection";
import { ScrollReveal } from "./scrollReveal";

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
    <ul
      className={
        isTopLevel ? "space-y-6 sm:space-y-8" : "ml-2 space-y-3 sm:space-y-4"
      }
    >
      {collections.map((collection, index) => (
        <ScrollReveal
          key={collection.slug}
          animation="fade-in-up"
          delay={index * 80}
          className=""
        >
          <li className="flex flex-col gap-y-1.5 sm:gap-y-2">
            <Link
              href={buildLocalePath(locale, collection.slug)}
              className={`font-semibold link-underline w-fit ${isTopLevel ? `text-2xl sm:text-3xl ${notoSerif.className}` : "text-base sm:text-lg"}`}
            >
              {collection.title}
            </Link>
            {collection.entries.length > 0 && (
              <ul className="ml-2 space-y-2 sm:space-y-3 mt-1.5 sm:mt-2">
                {collection.entries.map((entry, entryIndex) => (
                  <ScrollReveal
                    key={entry.slug}
                    animation="fade-in-left"
                    delay={entryIndex * 40}
                    className=""
                  >
                    <li>
                      <Link
                        href={buildLocalePath(
                          locale,
                          collection.slug,
                          entry.slug,
                        )}
                        className="link-underline hover:text-black dark:hover:text-white text-neutral-700 dark:text-neutral-300 w-fit transition-colors text-sm sm:text-base"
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
                  </ScrollReveal>
                ))}
              </ul>
            )}
          </li>
        </ScrollReveal>
      ))}
    </ul>
  );
}

export default CollectionList;
