import { ru } from "./ru";
import { kk } from "./kk";
import { en } from "./en";

export const translations = { ru, kk, en };
export type Locale = keyof typeof translations;
export type TranslationKey = keyof typeof ru;
export const languages = [
  { code: "ru", label: "RU", name: "Русский" },
  { code: "kk", label: "KZ", name: "Қазақша" },
  { code: "en", label: "EN", name: "English" },
] as const;
export function preferredLanguage(value: string | null): Locale {
  return languages.find((language) => language.code === value)?.code ?? "ru";
}
