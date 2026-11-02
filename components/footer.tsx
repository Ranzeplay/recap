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
      className={`py-4 sm:py-5 flex flex-col md:flex-row gap-2 items-center md:items-baseline justify-between px-4 sm:px-6 md:px-12 bg-neutral-200 text-neutral-800 mt-auto ${inter.className}`}
    >
      <p className="text-sm sm:text-base text-center md:text-left flex flex-row items-center gap-x-1.5">
        <Copyright size={16} />
        {parseInt(process.env.NEXT_PUBLIC_COPYRIGHT_YEAR ?? "2025", 10) <= 2025
          ? "2025"
          : `2025-${process.env.NEXT_PUBLIC_COPYRIGHT_YEAR}`}{" "}
        {brandName}
        <span className="text-neutral-400 mx-2"> | </span>
        {copyrightLabel}

      </p>
      {process.env.NEXT_PUBLIC_NODE_ENV === "production" ? (
        <p
          className={`text-xs ${jetbrainsMono.className} text-neutral-500 text-center md:text-right`}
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
