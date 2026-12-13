import type { Lang } from "./i18n";
import type { CurrencyCode } from "./types";

/**
 * 화면 언어에 맞는 표시 통화.
 * 앱의 모든 기준 금액은 원화(KRW)로 계산돼 있고, 표시할 때만 현지 통화로 환산한다.
 */
export const LANG_CURRENCY: Record<Lang, CurrencyCode> = {
  ko: "KRW",
  en: "USD",
  ja: "JPY",
  zh: "CNY",
  es: "EUR",
  fr: "EUR",
  de: "EUR",
  pt: "EUR",
  vi: "VND",
  th: "THB",
  id: "IDR",
  ru: "RUB",
};

export interface Fx {
  /** 1 USD = rates[CODE] (open.er-api.com 기준) */
  rates: Record<string, number> | null;
  /** 1 USD = usdKrw 원 */
  usdKrw: number;
}

export const FALLBACK_USD_KRW = 1325;

const FALLBACK_RATES: Record<string, number> = {
  KRW: 1325,
  USD: 1,
  JPY: 150,
  CNY: 7.2,
  EUR: 0.92,
  THB: 34.5,
  VND: 25400,
  IDR: 15800,
  RUB: 92,
};

export const FX_FALLBACK: Fx = { rates: FALLBACK_RATES, usdKrw: FALLBACK_USD_KRW };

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

const SYMBOL: Record<string, string> = {
  KRW: "₩",
  USD: "$",
  JPY: "¥",
  CNY: "¥",
  EUR: "€",
  VND: "₫",
  THB: "฿",
  IDR: "Rp",
  RUB: "₽",
};

/** 베트남 동·루블은 숫자 뒤에 기호를 붙인다 (1.864.000 ₫) */
const SUFFIX = new Set(["VND", "RUB"]);

function rateOf(rates: Record<string, number> | null, code: string): number {
  const v = rates?.[code];
  if (typeof v === "number" && v > 0) return v;
  return FALLBACK_RATES[code] ?? 1;
}

/** 원화 → 표시 통화 배율 */
export function krwFactor(rates: Record<string, number> | null, usdKrw: number, code: string): number {
  const base = usdKrw > 0 ? usdKrw : rateOf(rates, "KRW");
  return rateOf(rates, code) / (base > 0 ? base : FALLBACK_USD_KRW);
}

/** 통화 단위에 맞는 반올림 — 동·루피아는 큰 단위로 끊고, 달러·유로는 소액만 소수점 */
function roundMoney(code: string, v: number): number {
  if (!Number.isFinite(v)) return 0;
  const a = Math.abs(v);
  if (code === "VND" || code === "IDR") {
    if (a >= 100000) return Math.round(v / 10000) * 10000;
    if (a >= 10000) return Math.round(v / 1000) * 1000;
    if (a >= 1000) return Math.round(v / 100) * 100;
    return Math.round(v);
  }
  if (code === "KRW" || code === "JPY") {
    if (a >= 10000) return Math.round(v / 100) * 100;
    return Math.round(v);
  }
  if (a >= 1000) return Math.round(v / 10) * 10;
  if (a >= 10) return Math.round(v);
  return Math.round(v * 100) / 100;
}

/** 1 π 처럼 작은 값은 소수점을 남긴다 */
function roundRate(code: string, v: number): number {
  if (!Number.isFinite(v)) return 0;
  const a = Math.abs(v);
  if (code === "VND") return a >= 1000 ? Math.round(v / 100) * 100 : Math.round(v);
  if (code === "IDR") return a >= 1000 ? Math.round(v / 10) * 10 : Math.round(v);
  if (code === "KRW") return Math.round(v);
  if (code === "JPY") return a < 100 ? Math.round(v * 10) / 10 : Math.round(v);
  if (a >= 100) return Math.round(v);
  if (a >= 10) return Math.round(v * 10) / 10;
  return Math.round(v * 100) / 100;
}

function decimalsFor(value: number): number {
  if (Number.isInteger(value)) return 0;
  return Math.abs(value) < 1 ? 2 : Number.isInteger(value * 10) ? 1 : 2;
}

function layout(code: string, lang: Lang, value: number, digits: number): string {
  let n: string;
  try {
    n = new Intl.NumberFormat(LOCALE[lang], {
      maximumFractionDigits: digits,
      minimumFractionDigits: digits,
    }).format(value);
  } catch {
    n = String(value);
  }
  const sym = SYMBOL[code] ?? code;
  return SUFFIX.has(code) ? `${n} ${sym}` : `${sym}${n}`;
}

/** 원화 금액 → 언어에 맞는 현지 통화 문자열 (ko: ₩72,000 / en: $54 / zh: ¥392) */
export function fmtLocalMoney(lang: Lang, krw: number, fx: Fx, code?: string): string {
  if (!Number.isFinite(krw)) return "—";
  const cur = code ?? LANG_CURRENCY[lang];
  const v = roundMoney(cur, krw * krwFactor(fx.rates, fx.usdKrw, cur));
  return layout(cur, lang, v, decimalsFor(v));
}

/** 원화 금액 범위 → "₩19,200~₩30,300" */
export function fmtLocalRange(lang: Lang, low: number, high: number, fx: Fx, code?: string): string {
  return `${fmtLocalMoney(lang, low, fx, code)}~${fmtLocalMoney(lang, high, fx, code)}`;
}

/** 1 π ≈ $0.06 — 상단 배지·상태 시트용 */
export function fmtPiRate(lang: Lang, piKrw: number, fx: Fx): string {
  if (!piKrw || piKrw <= 0) return "—";
  const cur = LANG_CURRENCY[lang];
  const v = roundRate(cur, piKrw * krwFactor(fx.rates, fx.usdKrw, cur));
  return layout(cur, lang, v, decimalsFor(v));
}

/** 통화 코드 → 기호 (참고 표시용) */
export function currencySymbol(code: string): string {
  return SYMBOL[code] ?? code;
}
