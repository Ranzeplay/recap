import { locales } from "@/lib/i18n/config";
import { COMMITS_PER_PAGE } from "@/models/changelog";
import { getCommitHistory } from "@/utils/git";

export const dynamic = "force-static";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export function GET() {
  return Response.json(getCommitHistory().slice(COMMITS_PER_PAGE));
}
