import type { Locale } from "./config";
import type { AppDictionary } from "./dictionaries/en-us";
import enUsDictionary from "./dictionaries/en-us";
import zhCnDictionary from "./dictionaries/zh-cn";

const dictionaries: Record<Locale, AppDictionary> = {
  "en-us": enUsDictionary,
  "zh-cn": zhCnDictionary,
};

export async function getDictionary(locale: Locale): Promise<AppDictionary> {
  return dictionaries[locale];
}

export type { AppDictionary };
