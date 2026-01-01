import {
  Disclosure,
  DisclosureButton,
  DisclosurePanel,
} from "@headlessui/react";
import { ChevronUp } from "lucide-react";
import { Noto_Sans_SC } from "next/font/google";
import type FrontMatter from "@/models/frontMatter";

const notoSans = Noto_Sans_SC({
  weight: ["400", "700"],
  subsets: ["latin"],
  display: "swap",
});

export const ArticleMetadata = ({
  props,
  labels,
}: {
  props: FrontMatter;
  labels: {
    heading: string;
    title: string;
    description: string;
    createdAt: string;
    updatedAt: string;
  };
}) => {
  return (
    <div
      className={`mt-6 sm:mt-8 bg-neutral-100 shadow-md rounded-md border border-neutral-200 ${notoSans.className}`}
    >
      <Disclosure>
        <DisclosureButton className="group w-full px-3 sm:px-4 py-3 sm:py-4 font-semibold text-left hover:bg-neutral-200 rounded-md transition-colors flex flex-row justify-between items-center touch-target">
          <h5 className="text-sm sm:text-base">{labels.heading}</h5>
          <ChevronUp
            size={16}
            className="group-data-open:rotate-180 transition-transform"
          />
        </DisclosureButton>
        <DisclosurePanel
          transition
          className="origin-top transition duration-200 ease-out data-closed:-translate-y-6 data-closed:opacity-0 px-3 sm:px-4 pb-3 sm:pb-4"
        >
          <ul className="ml-2 sm:ml-4 list-inside space-y-2 text-sm sm:text-base">
            {props.title && (
              <li className="flex flex-col sm:flex-row sm:gap-x-1">
                <p className="font-bold">{labels.title}:</p>
                <p className="break-words">{props.title}</p>
              </li>
            )}
            {props.description && (
              <li className="flex flex-col sm:flex-row sm:gap-x-1">
                <p className="font-bold">{labels.description}:</p>
                <p className="break-words">{props.description}</p>
              </li>
            )}
            {props.createdAt && (
              <li className="flex flex-col sm:flex-row sm:gap-x-1">
                <p className="font-bold">{labels.createdAt}:</p>
                <p>{new Date(props.createdAt).toLocaleString()}</p>
              </li>
            )}
            {props.updatedAt && (
              <li className="flex flex-col sm:flex-row sm:gap-x-1">
                <p className="font-bold">{labels.updatedAt}:</p>
                <p>{new Date(props.updatedAt).toLocaleString()}</p>
              </li>
            )}
          </ul>
        </DisclosurePanel>
      </Disclosure>
    </div>
  );
};

export default ArticleMetadata;
