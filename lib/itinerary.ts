import type { Lang, TFn } from "./i18n";
import { pickBi } from "./format";
import type { Destination } from "./types";

/** 현지 교통카드 이름 (국가별 브랜드 — 번역하지 않는 고유명사) */
const PASS: Record<string, string> = {
  kr: "T-money",
  jp: "Suica",
  us: "MetroCard",
  ca: "Compass Card",
  gb: "Oyster",
  fr: "Navigo Easy",
  de: "Deutschlandticket",
  es: "T-casual",
  it: "Roma Pass",
  th: "Rabbit Card",
  vn: "Grab",
  au: "Opal",
  nz: "AT HOP",
  ae: "Nol Card",
  eg: "Cairo Metro Card",
  br: "Bilhete Único",
  id: "Grab",
  tw: "EasyCard",
  sg: "EZ-Link",
  cn: "Shanghai Metro Card",
  ar: "SUBE",
  pe: "Tarjeta Metropolitana",
  za: "MyCiTi",
};

export function transitPassFor(cc?: string): string {
  return PASS[(cc ?? "").toLowerCase()] ?? "Grab";
}

export function transitPass(dest: Destination): string {
  return transitPassFor(dest.country);
}

export function rideAppNameFor(cc?: string): string {
  const c = (cc ?? "").toLowerCase();
  if (c === "kr") return "카카오 T";
  if (["th", "vn", "id", "sg", "my", "ph"].includes(c)) return "Grab";
  if (["cn", "tw"].includes(c)) return "디디추싱 · Uber";
  return "Uber";
}

export function rideAppName(dest: Destination): string {
  return rideAppNameFor(dest.country);
}

export interface PlanSlot {
  time: string;
  kind: "move" | "spot" | "food" | "free" | "shop";
  title: string;
}

export interface DayPlan {
  title: string;
  desc: string;
  slots: PlanSlot[];
}

const nights = (dest: Destination) => (dest.trip === "twoNights" ? 2 : dest.trip === "oneNight" ? 1 : 0);

/** 여행지 데이터에서 실제 3일 일정을 만든다 (숙소·맛집·명소·공항 좌표 기반) */
export function buildItinerary(dest: Destination, t: TFn, lang: Lang): DayPlan[] {
  const spot = (i: number) => pickBi(lang, dest.piSpots[i % dest.piSpots.length]);
  const food = (i: number) => {
    const f = dest.foods[i % Math.max(1, dest.foods.length)];
    return f ? `${pickBi(lang, f.name)} · ${pickBi(lang, f.menu)}` : t("plan.eatFree");
  };
  const airport = dest.airport ? pickBi(lang, dest.airport.name) : t("dest.flight");
  const hotel = dest.stays[0] ? pickBi(lang, dest.stays[0].name) : t("stay.stays");

  return [
    {
      title: t("pi.plan1"),
      desc: t("pi.plan1d"),
      slots: [
        { time: "14:00", kind: "move", title: t("plan.arrive", { airport }) },
        { time: "15:30", kind: "spot", title: t("plan.checkin", { hotel }) },
        { time: "17:00", kind: "spot", title: t("plan.spot", { spot: spot(0) }) },
        { time: "19:00", kind: "food", title: food(0) },
      ],
    },
    {
      title: t("pi.plan2"),
      desc: t("pi.plan2d"),
      slots: [
        { time: "09:30", kind: "spot", title: t("plan.spot", { spot: spot(1) }) },
        { time: "12:30", kind: "food", title: food(1) },
        { time: "14:30", kind: "free", title: t("plan.freeTime") },
        { time: "19:00", kind: "food", title: food(2) },
      ],
    },
    {
      title: t("pi.plan3"),
      desc: t("pi.plan3d"),
      slots: [
        { time: "09:30", kind: "spot", title: t("plan.spot", { spot: spot(2) }) },
        { time: "12:00", kind: "shop", title: t("plan.shopping") },
        { time: "15:00", kind: "move", title: t("plan.airportMove", { airport }) },
        { time: "18:00", kind: "move", title: t("plan.flyHome") },
      ],
    },
  ];
}

export interface BudgetRow {
  key: "air" | "stay" | "food" | "local";
  label: string;
  value: string;
}

/** 예상 경비 — 항공(원화 → 표시 통화)과 현지 경비(현지 통화)를 나눠 실제 데이터로 계산 */
export function buildBudget(
  dest: Destination,
  t: TFn,
  fmtMoney: (lang: Lang, amount: number, cur: Destination["currency"]) => string,
  money: (krw: number) => string,
  lang: Lang
): { rows: BudgetRow[]; localTotal: string; air: string } {
  const n = nights(dest);
  const stay = (dest.stays[0]?.price ?? 0) * Math.max(1, n);
  const perMeal = dest.foods.length
    ? dest.foods.reduce((a, f) => a + (f.perMin + f.perMax) / 2, 0) / dest.foods.length
    : 0;
  const meals = Math.round(perMeal * 3 * 3);
  const local = Math.round((stay + meals) * 0.18);
  const total = stay + meals + local;
  return {
    air: `${money(dest.transitFare)}~`,
    localTotal: fmtMoney(lang, total, dest.currency),
    rows: [
      { key: "air", label: t("plan.airFare"), value: `${money(dest.transitFare)}~` },
      { key: "stay", label: t("plan.stayCost", { n: Math.max(1, n) }), value: fmtMoney(lang, stay, dest.currency) },
      { key: "food", label: t("plan.foodCost"), value: fmtMoney(lang, meals, dest.currency) },
      { key: "local", label: t("plan.localCost"), value: fmtMoney(lang, local, dest.currency) },
    ],
  };
}
