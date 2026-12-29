import { Copyright } from "lucide-react";
import Link from "next/link";
import { inter, jetbrainsMono } from "@/app/fonts/latin";
import type { Locale } from "@/lib/i18n/config";
import type { AppDictionary } from "@/lib/i18n/getDictionary";
import { buildLocalePath } from "@/lib/i18n/routing";

interface FooterProps {
  locale: Locale;
  brandName: string;
  copyrightLabel: string;
  labels: AppDictionary["footer"];
}

export const Footer = ({
  locale,
  brandName,
  copyrightLabel,
  labels,
}: FooterProps) => {
  const mainSiteUrl = process.env.NEXT_PUBLIC_MAIN_SITE?.trim();

  return (
    <footer
      className={`border-t border-paper-edge bg-paper py-4 sm:py-5 flex flex-col md:flex-row gap-2 items-center md:items-baseline justify-between px-4 sm:px-6 md:px-12 text-neutral-800 dark:text-neutral-200 mt-auto ${inter.className}`}
    >
      <p className="text-sm sm:text-base text-center md:text-left flex flex-wrap justify-center md:justify-start items-center gap-x-1.5 gap-y-1 leading-relaxed min-w-0">
        <Copyright size={16} className="shrink-0" />
        <span>
          {parseInt(process.env.NEXT_PUBLIC_COPYRIGHT_YEAR ?? "2025", 10) <=
          2025
            ? "2025"
            : `2025-${process.env.NEXT_PUBLIC_COPYRIGHT_YEAR}`}{" "}
          {brandName}
        </span>
        <span className="hidden sm:inline text-neutral-400 dark:text-neutral-500 mx-1">
          |
        </span>
        <span className="basis-full sm:basis-auto inline-flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1">
          <span>{copyrightLabel}</span>
          {mainSiteUrl && (
            <>
              <span
                aria-hidden="true"
                className="text-neutral-400 dark:text-neutral-500 mx-1"
              >
                |
              </span>
              <a
                href={mainSiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline underline-offset-4"
              >
                {labels.mainSite}
              </a>
            </>
          )}
        </span>
      </p>
      {process.env.NEXT_PUBLIC_NODE_ENV === "production" ? (
        <Link
          href={buildLocalePath(locale, "changelog")}
          className={`text-xs ${jetbrainsMono.className} text-neutral-600 dark:text-neutral-300 text-center md:text-right wrap-break-word max-w-full hover:underline`}
        >
          {labels.revisionLabel}: {process.env.NEXT_PUBLIC_COMMIT_HASH} @{" "}
          {process.env.NEXT_PUBLIC_BUILD_TIME}
        </Link>
      ) : (
        <Link
          href={buildLocalePath(locale, "changelog")}
          className={`text-xs ${jetbrainsMono.className} text-neutral-600 dark:text-neutral-300 text-center md:text-right hover:underline`}
        >
          {labels.developmentBuild}
        </Link>
      )}
    </footer>
  );
};

export default Footer;
