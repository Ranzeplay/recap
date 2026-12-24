import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import NavbarTitleSetter from "@/components/navbarTitleSetter";
import { type Locale, locales } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { buildLocalePath } from "@/lib/i18n/routing";
import { COMMITS_PER_PAGE } from "@/models/changelog";
import { getCommitHistory } from "@/utils/git";
import { socialMetadata } from "@/utils/social-metadata";
import CommitTimeline from "./commit-timeline";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  const dictionary = await getDictionary(locale);
  const title = `${dictionary.changelog.title} - ${dictionary.common.brandFull}`;
  const description = dictionary.changelog.description;
  return {
    title,
    description,
    ...socialMetadata("/social/default.png", title, description),
  };
}

export default async function ChangelogPage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  const dictionary = await getDictionary(locale);
  const commits = getCommitHistory();
  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-10 sm:px-8 sm:py-16">
      <NavbarTitleSetter title={dictionary.changelog.title} />
      <Link
        href={buildLocalePath(locale)}
        className="mb-12 inline-flex items-center gap-2 text-sm text-neutral-500 transition-colors hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        {dictionary.common.brandFull}
      </Link>
      <h1 className="mb-12 text-3xl font-bold tracking-tight sm:text-4xl">
        {dictionary.changelog.title}
      </h1>
      <CommitTimeline
        initialCommits={commits.slice(0, COMMITS_PER_PAGE)}
        hasOlder={commits.length > COMMITS_PER_PAGE}
        locale={locale}
        labels={dictionary.changelog}
      />
    </main>
  );
}
