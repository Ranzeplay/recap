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

function formatDateWithUtc(dateValue: string) {
  const date = new Date(dateValue);
  const options: Intl.DateTimeFormatOptions = {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  };
  const localDate = date.toLocaleString(undefined, options);
  const utcDate = date.toLocaleString(undefined, {
    ...options,
    timeZone: "UTC",
    timeZoneName: "short",
  });

  return `${localDate}\t[${utcDate}]`;
}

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
      className={`mt-6 sm:mt-8 bg-neutral-100 dark:bg-neutral-800 shadow-md rounded-md border border-neutral-200 dark:border-neutral-700 ${notoSans.className}`}
    >
      <Disclosure>
        <DisclosureButton className="group w-full px-3 sm:px-4 py-3 font-semibold text-left hover:bg-neutral-200 dark:hover:bg-neutral-700 rounded-md transition-colors flex flex-row justify-between items-center touch-target">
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
          <ul className="ml-2 sm:ml-4 list-inside space-y-2 text-sm sm:text-base mt-2">
            {props.title && (
              <li className="flex flex-col sm:flex-row sm:gap-x-1">
                <p className="font-bold">{labels.title}:</p>
                <p className="wrap-break-word">{props.title}</p>
              </li>
            )}
            {props.description && (
              <li className="flex flex-col sm:flex-row sm:gap-x-1">
                <p className="font-bold">{labels.description}:</p>
                <p className="wrap-break-word">{props.description}</p>
              </li>
            )}
            {props.createdAt && (
              <li className="flex flex-col sm:flex-row sm:gap-x-1">
                <p className="font-bold">{labels.createdAt}:</p>
                <p>{formatDateWithUtc(props.createdAt)}</p>
              </li>
            )}
            {props.updatedAt && (
              <li className="flex flex-col sm:flex-row sm:gap-x-1">
                <p className="font-bold">{labels.updatedAt}:</p>
                <p>{formatDateWithUtc(props.updatedAt)}</p>
              </li>
            )}
          </ul>
        </DisclosurePanel>
      </Disclosure>
    </div>
  );
};

export default ArticleMetadata;
