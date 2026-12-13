import type { Lang } from "./i18n";
import type { CurrencyCode } from "./types";

const LOCALE: Record<Lang, string> = {
  ko: "ko-KR",
  en: "en-US",
  ja: "ja-JP",
  zh: "zh-CN",
  es: "es-ES",
  fr: "fr-FR",
  de: "de-DE",
  pt: "pt-BR",
  vi: "vi-VN",
  th: "th-TH",
  id: "id-ID",
  ru: "ru-RU",
};

const ZERO_DECIMAL: CurrencyCode[] = ["KRW", "JPY", "VND"];

export function fmtMoney(lang: Lang, amount: number, currency: CurrencyCode): string {
  const zero = ZERO_DECIMAL.includes(currency);
  const digits = zero ? 0 : Number.isInteger(amount) ? 0 : 2;
  try {
    return new Intl.NumberFormat(LOCALE[lang], {
      style: "currency",
      currency,
      maximumFractionDigits: digits,
      minimumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${amount.toLocaleString()} ${currency}`;
  }
}

/** 원화 금액: ko는 "72,000원", 그 외 "₩72,000" */
export function fmtWon(lang: Lang, amount: number): string {
  if (lang === "ko") return `${Math.round(amount).toLocaleString("ko-KR")}원`;
  try {
    return new Intl.NumberFormat(LOCALE[lang], {
      style: "currency",
      currency: "KRW",
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `₩${Math.round(amount).toLocaleString()}`;
  }
}

/** 원화 금액 -> π 환산 (1 π = piKrw 원) */
export function fmtPi(lang: Lang, krw: number, piKrw: number): string {
  if (!piKrw || piKrw <= 0) return "—";
  return `${fmtNum(lang, Math.round(krw / piKrw))} π`;
}

export const MONTH_LOCALE: Record<Lang, string> = LOCALE;

/** 1~12 -> "12월" / "Dec" / "12月" */
export function monthName(lang: Lang, m: number): string {
  try {
    return new Intl.DateTimeFormat(LOCALE[lang], { month: "short" }).format(new Date(2026, m - 1, 1));
  } catch {
    return `${m}`;
  }
}

export function fmtNum(lang: Lang, n: number): string {
  try {
    return new Intl.NumberFormat(LOCALE[lang]).format(n);
  } catch {
    return String(n);
  }
}

/** duration in minutes -> "2시간 10분" style, localized unit words */
export function fmtDuration(min: number, units: { hour: string; min: string }): string {
  if (min < 60) return `${min}${units.min}`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (m === 0) return `${h}${units.hour}`;
  return `${h}${units.hour} ${m}${units.min}`;
}

export function minutesToHHMM(base: Date, addMin: number): string {
  const d = new Date(base.getTime() + addMin * 60000);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

export function pickBi(lang: Lang, b: { ko: string; en: string }): string {
  return lang === "ko" ? b.ko : b.en;
}

/** 12개국어 이름 중 화면 언어를 고른다 (없으면 영어) */
export function pickL(lang: Lang, l: Partial<Record<Lang, string>> & { ko: string; en: string }): string {
  return l[lang] ?? l.en ?? l.ko;
}
