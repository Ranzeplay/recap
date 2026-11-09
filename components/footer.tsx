import { Copyright } from "lucide-react";
import { Inter, JetBrains_Mono } from "next/font/google";

const inter = Inter({
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: "400",
});

interface FooterProps {
  brandName: string;
  copyrightLabel: string;
  labels: {
    developmentBuild: string;
    revisionLabel: string;
  };
}

export const Footer = ({ brandName, copyrightLabel, labels }: FooterProps) => {
  return (
    <footer
      className={`py-4 sm:py-5 flex flex-col md:flex-row gap-2 items-center md:items-baseline justify-between px-4 sm:px-6 md:px-12 bg-neutral-200 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 mt-auto ${inter.className}`}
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
        <span className="basis-full sm:basis-auto">{copyrightLabel}</span>
      </p>
      {process.env.NEXT_PUBLIC_NODE_ENV === "production" ? (
        <p
          className={`text-xs ${jetbrainsMono.className} text-neutral-500 text-center md:text-right wrap-break-word max-w-full`}
        >
          {labels.revisionLabel}: {process.env.NEXT_PUBLIC_COMMIT_HASH} @{" "}
          {process.env.NEXT_PUBLIC_BUILD_TIME}
        </p>
      ) : (
        <p
          className={`text-xs ${jetbrainsMono.className} text-neutral-500 text-center md:text-right`}
        >
          {labels.developmentBuild}
        </p>
      )}
    </footer>
  );
};

export default Footer;
