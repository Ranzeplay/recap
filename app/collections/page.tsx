import { Noto_Serif_SC } from "next/font/google";
import CollectionList from "@/components/collectionList";
import NavbarTitleSetter from "@/components/navbarTitleSetter";
import { getCollections } from "@/utils/filesystem";

const notoSerif = Noto_Serif_SC({
  weight: ["400", "700"],
  subsets: ["latin"],
  display: "swap",
});

export async function generateMetadata() {
  return {
    title: `Collections - Ranzeplay's Recap`,
  };
}

export default async function Page() {
  const collections = await getCollections();

  return (
    <>
      <NavbarTitleSetter title="Collections" />
      <div className="container mx-auto mt-16 mb-8 px-4 md:px-12">
        <div className="flex flex-col gap-y-12">
          <h1 className={`text-5xl font-bold ${notoSerif.className}`}>
            Collections
          </h1>

          <div className="h-1 w-full bg-neutral-300"></div>

          <div className="ml-2">
            <CollectionList collections={collections} isTopLevel={true} />
          </div>
        </div>
      </div>
    </>
  );
}
