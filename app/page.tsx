import { redirect } from "next/navigation";
import { defaultLocale } from "@/lib/i18n/config";
import { buildLocalePath } from "@/lib/i18n/routing";

export default function RootRedirect() {
  redirect(buildLocalePath(defaultLocale));
}
