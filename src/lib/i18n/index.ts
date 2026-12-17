import type { Locale } from "../types";
import { en, type TranslationKey } from "./en";
import { fa } from "./fa";

export type { TranslationKey };

export const dictionaries: Record<Locale, Record<TranslationKey, string>> = {
  en,
  fa,
};

export const LOCALES: Locale[] = ["en", "fa"];
export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_COOKIE = "tf_locale";

export const LOCALE_META: Record<
  Locale,
  { label: string; nativeLabel: string; dir: "ltr" | "rtl"; flag: string }
> = {
  en: { label: "English", nativeLabel: "English", dir: "ltr", flag: "EN" },
  fa: { label: "Persian", nativeLabel: "فارسی", dir: "rtl", flag: "FA" },
};

export function isLocale(value: unknown): value is Locale {
  return value === "en" || value === "fa";
}

export function translate(
  locale: Locale,
  key: TranslationKey,
  values?: Record<string, string | number>,
): string {
  const dictionary = dictionaries[locale] ?? dictionaries[DEFAULT_LOCALE];
  const template = dictionary[key] ?? en[key] ?? key;
  if (!values) return template;
  return template.replace(/\{(\w+)\}/g, (match, token: string) =>
    token in values ? String(values[token]) : match,
  );
}
