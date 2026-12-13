import ko, { type Key, type Messages } from "./ko";
import en from "./en";
import ja from "./ja";
import zh from "./zh";
import es from "./es";
import fr from "./fr";
import de from "./de";
import pt from "./pt";
import vi from "./vi";
import th from "./th";
import id from "./id";
import ru from "./ru";

export const LANGS = ["ko", "en", "ja", "zh", "es", "fr", "de", "pt", "vi", "th", "id", "ru"] as const;
export type Lang = (typeof LANGS)[number];

export const LANG_META: Record<Lang, { name: string; code: string; flag: string }> = {
  ko: { name: "한국어", code: "KO", flag: "🇰🇷" },
  en: { name: "English", code: "EN", flag: "🇺🇸" },
  ja: { name: "日本語", code: "JA", flag: "🇯🇵" },
  zh: { name: "中文", code: "ZH", flag: "🇨🇳" },
  es: { name: "Español", code: "ES", flag: "🇪🇸" },
  fr: { name: "Français", code: "FR", flag: "🇫🇷" },
  de: { name: "Deutsch", code: "DE", flag: "🇩🇪" },
  pt: { name: "Português", code: "PT", flag: "🇧🇷" },
  vi: { name: "Tiếng Việt", code: "VI", flag: "🇻🇳" },
  th: { name: "ไทย", code: "TH", flag: "🇹🇭" },
  id: { name: "Bahasa Indonesia", code: "ID", flag: "🇮🇩" },
  ru: { name: "Русский", code: "RU", flag: "🇷🇺" },
};

const DICTS: Record<Lang, Messages> = { ko, en, ja, zh, es, fr, de, pt, vi, th, id, ru };

export type TFn = (key: Key, vars?: Record<string, string | number>) => string;

export function makeT(lang: Lang): TFn {
  const dict = DICTS[lang] ?? ko;
  return (key, vars) => {
    let s = dict[key] ?? ko[key] ?? key;
    if (vars) {
      for (const [k, v] of Object.entries(vars)) {
        s = s.replace(new RegExp(`\\{${k}\\}`, "g"), String(v));
      }
    }
    return s;
  };
}

export function isLang(x: string | null | undefined): x is Lang {
  return !!x && (LANGS as readonly string[]).includes(x);
}

export function hasKey(lang: Lang, key: string): key is Key {
  return key in DICTS[lang];
}

export { DICTS };
export type { Key, Messages };
