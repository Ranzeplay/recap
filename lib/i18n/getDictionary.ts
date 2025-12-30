import type { AppDictionary } from "./dictionaries/en-us";
import enUsDictionary from "./dictionaries/en-us";
import zhCnDictionary from "./dictionaries/zh-cn";
import type { Locale } from "./config";

const dictionaries: Record<Locale, AppDictionary> = {
  "en-us": enUsDictionary,
  "zh-cn": zhCnDictionary,
};

export async function getDictionary(locale: Locale): Promise<AppDictionary> {
  return dictionaries[locale];
}

export type { AppDictionary };
