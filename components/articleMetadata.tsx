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
      className={`mt-8 bg-neutral-100 shadow-md rounded-md border border-neutral-200 ${notoSans.className}`}
    >
      <Disclosure>
        <DisclosureButton className="group w-full px-4 py-4 font-semibold text-left hover:bg-neutral-200 rounded-md transition-colors flex flex-row justify-between items-center">
          <h5>{labels.heading}</h5>
          <ChevronUp
            size={16}
            className="group-data-open:rotate-180 transition-transform"
          />
        </DisclosureButton>
        <DisclosurePanel
          transition
          className="origin-top transition duration-200 ease-out data-closed:-translate-y-6 data-closed:opacity-0 px-4 pb-4"
        >
          <ul className="ml-4 list-inside space-y-2">
            {props.title && (
              <li className="flex flex-row gap-x-1">
                <p className="font-bold">{labels.title}:</p>
                <p>{props.title}</p>
              </li>
            )}
            {props.description && (
              <li className="flex flex-row gap-x-1">
                <p className="font-bold">{labels.description}:</p>
                <p>{props.description}</p>
              </li>
            )}
            {props.createdAt && (
              <li className="flex flex-row gap-x-1">
                <p className="font-bold">{labels.createdAt}:</p>
                <p>{new Date(props.createdAt).toLocaleDateString()}</p>
              </li>
            )}
            {props.updatedAt && (
              <li className="flex flex-row gap-x-1">
                <p className="font-bold">{labels.updatedAt}:</p>
                <p>{new Date(props.updatedAt).toLocaleDateString()}</p>
              </li>
            )}
          </ul>
        </DisclosurePanel>
      </Disclosure>
    </div>
  );
};

export default ArticleMetadata;
