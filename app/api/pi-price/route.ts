import { NextResponse } from "next/server";

export const revalidate = 300;

type Price = {
  ok: boolean;
  piUsd: number;
  usdKrw: number;
  piKrw: number;
  /** 1 USD 기준 주요 통화 환율 (화면 언어별 현지 통화 표시용) */
  rates: Record<string, number>;
  source: string;
  fetchedAt: string;
};

const FALLBACK_PI_USD = 0.0566;
const FALLBACK_USD_KRW = 1325;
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
  GBP: 0.79,
  AUD: 1.52,
  CAD: 1.37,
  SGD: 1.34,
  TWD: 32,
  AED: 3.67,
};
const FX_CODES = [
  "KRW", "USD", "JPY", "CNY", "EUR", "THB", "VND", "IDR", "RUB",
  "GBP", "AUD", "CAD", "SGD", "TWD", "AED",
];
const TTL = 5 * 60 * 1000;

let cache: { at: number; data: Price } | null = null;

async function getJson(url: string, ms = 6000): Promise<Record<string, unknown> | null> {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), ms);
  try {
    const r = await fetch(url, {
      signal: ctl.signal,
      headers: { accept: "application/json", "user-agent": "world-travel-pi/1.0" },
      next: { revalidate: 300 },
    });
    if (!r.ok) return null;
    return (await r.json()) as Record<string, unknown>;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function piUsd(): Promise<{ usd: number; source: string }> {
  // 1) same-family price feed (OKX PI/USDT, cached there)
  const feed = await getJson("https://global-robot-app.vercel.app/api/pi-price");
  if (feed && feed.ok !== false) {
    const v = Number(feed.usd);
    if (Number.isFinite(v) && v > 0) return { usd: v, source: "OKX PI/USDT" };
  }
  // 2) OKX directly
  const okx = await getJson("https://www.okx.com/api/v5/market/ticker?instId=PI-USDT");
  const data = okx && Array.isArray(okx.data) ? (okx.data[0] as Record<string, unknown>) : null;
  const last = data ? Number(data.last) : NaN;
  if (Number.isFinite(last) && last > 0) return { usd: last, source: "OKX PI/USDT" };
  return { usd: FALLBACK_PI_USD, source: "fallback" };
}

async function fxRates(): Promise<{ krw: number; rates: Record<string, number>; ok: boolean }> {
  const fx = await getJson("https://open.er-api.com/v6/latest/USD");
  const raw = fx && (fx.rates as Record<string, number> | undefined);
  const rates: Record<string, number> = { ...FALLBACK_RATES };
  let hits = 0;
  if (raw) {
    for (const code of FX_CODES) {
      const v = Number(raw[code]);
      if (Number.isFinite(v) && v > 0) {
        rates[code] = v;
        hits += 1;
      }
    }
  }
  const krw = Number(rates.KRW);
  return { krw: Number.isFinite(krw) && krw > 0 ? krw : FALLBACK_USD_KRW, rates, ok: hits >= 5 };
}

export async function GET() {
  if (cache && Date.now() - cache.at < TTL) {
    return NextResponse.json(cache.data, { headers: { "cache-control": "public, max-age=60" } });
  }

  const [pi, fx] = await Promise.all([piUsd(), fxRates()]);
  const piKrw = Math.round(pi.usd * fx.krw * 100) / 100;
  const data: Price = {
    ok: pi.source !== "fallback" && fx.ok,
    piUsd: pi.usd,
    usdKrw: fx.krw,
    piKrw,
    rates: fx.rates,
    source: `${pi.source}${fx.ok ? "" : " · FX fallback"}`,
    fetchedAt: new Date().toISOString(),
  };
  if (data.ok) cache = { at: Date.now(), data };
  return NextResponse.json(data, { headers: { "cache-control": "public, max-age=60" } });
}
