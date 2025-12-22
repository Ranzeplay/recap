import { Noto_Serif_SC } from "next/font/google";
import NavbarTitleSetter from "@/components/navbarTitleSetter";

const notoSerif = Noto_Serif_SC({
  weight: ["400", "700"],
  subsets: ["latin"],
  display: "swap",
});

export default function Page() {
  return (
    <>
      <NavbarTitleSetter title="Timeline" />
      <div className="container mx-auto mt-16 mb-8 px-4 md:px-12">
        <div className="flex flex-col gap-y-12">
          <h1 className={`text-5xl font-bold ${notoSerif.className}`}>
            Timeline
          </h1>

          <div className="h-1 w-full bg-neutral-300"></div>
        </div>
      </div>
    </>
  );
}
