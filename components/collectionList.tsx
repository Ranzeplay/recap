import Link from "next/link";
import type { Collection } from "@/models/collection";

function CollectionList({
  collections,
  isTopLevel,
}: {
  collections: Collection[];
  isTopLevel: boolean;
}) {
  return (
    <ul className={isTopLevel ? "space-y-8" : "ml-2 space-y-4"}>
      {collections.map((collection) => (
        <li key={collection.slug} className="flex flex-col gap-y-2">
          <Link
            href={`/${collection.slug}`}
            className={`font-semibold hover:underline w-fit ${isTopLevel ? "text-3xl font-serif" : "texLink"}`}
          >
            {collection.title}
          </Link>
          {collection.entries.length > 0 && (
            <ul className="ml-2 space-y-2">
              {collection.entries.map((entry) => (
                <li key={entry.slug}>
                  <Link
                    href={`/${collection.slug}/${entry.slug}`}
                    className="hover:underline hover:text-black text-neutral-700 w-fit"
                  >
                    {entry.title}
                  </Link>
                  {"entries" in entry && entry.entries.length > 0 && (
                    <CollectionList
                      collections={[entry as Collection]}
                      isTopLevel={false}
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
