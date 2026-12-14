"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Icon from "./Icons";
import { ExploreTab, HomeTab, MyTab, PlanTab, RouteView } from "./tabs";
import type { AppCtx, OriginPoint, PiAccount, RouteMode, SheetName, TabName } from "./context";
import { LangSheet, LoginSheet, PiSheet, PlaceSheet, PrepSheet, StatusSheet } from "./sheets";
import { LANG_META, isLang, makeT, type Lang } from "@/lib/i18n";
import { ORIGINS } from "@/lib/links";
import { getDest } from "@/lib/data/destinations";
import { fmtLocalMoney, fmtLocalRange, fmtPiRate, FX_FALLBACK, type Fx } from "@/lib/currency";
import { pickL } from "@/lib/format";
import type { Place } from "@/lib/place";
import { initPiWhenReady } from "@/lib/pi";
import type { PrepItemKey } from "@/lib/types";

const LS = {
  lang: "wt_lang_v1",
  dest: "wt_dest_v1",
  origin: "wt_origin_v1",
  checks: "wt_checks_v1",
  pi: "wt_pi_v1",
  user: "wt_user_v1",
  ledger: "wt_ledger_v1",
  place: "wt_place_v1",
};

const DEFAULT_ORIGIN: OriginPoint = { ...ORIGINS[0] };
const FALLBACK_PI_KRW = 75;
const CHECKIN_POINTS = 20;
const POINTS_COST = 50;

type Ledger = Record<string, { points: number; last: string; streak: number }>;

const TABS: { id: TabName; icon: "home" | "search" | "cal" | "user" }[] = [
  { id: "home", icon: "home" },
  { id: "explore", icon: "search" },
  { id: "plan", icon: "cal" },
  { id: "my", icon: "user" },
];

const dayStr = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const today = () => dayStr(new Date());

const yesterday = () => {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return dayStr(d);
};

/** 헤더의 π 로그인 / @username 버튼 */
function AccountChip({ ctx, small = false }: { ctx: AppCtx; small?: boolean }) {
  const { account, openLogin, setTab, t } = ctx;
  const cls = `glass acct ${small ? "sm" : ""}`;
  if (account) {
    return (
      <button
        className={`${cls} on`}
        type="button"
        onClick={() => setTab("my")}
        aria-label={t("my.account")}
        title={account.username ? `@${account.username}` : t("pi.loggedIn")}
      >
        <i className="acctpi">π</i>
        <span className="acctname">{account.username ? `@${account.username}` : t("pi.loggedIn")}</span>
      </button>
    );
  }
  return (
    <button className={cls} type="button" onClick={openLogin} aria-label={t("pi.login")}>
      <span className="acctname">{t("pi.loginShort")}</span>
    </button>
  );
}

export default function TravelApp() {
  const [lang, setLang] = useState<Lang>("ko");
  const [tab, setTab] = useState<TabName>("home");
  const [destId, setDestId] = useState("jeju");
  const [origin, setOrigin] = useState<OriginPoint>(DEFAULT_ORIGIN);
  const [geoOk, setGeoOk] = useState(false);
  const [sheet, setSheet] = useState<SheetName | null>(null);
  const [checks, setChecks] = useState<Record<string, boolean>>({});
  const [piMap, setPiMap] = useState<Record<string, boolean>>({});
  const [hydrated, setHydrated] = useState(false);
  const [view, setView] = useState<"tabs" | "route">("tabs");
  const [routeMode, setRouteMode] = useState<RouteMode>("transit");
  const [customPlace, setCustomPlace] = useState<Place | null>(null);
  /** 일정·마이 탭이 기준으로 삼는 여행지 (검색 도시면 그 도시) */
  const [planPlace, setPlanPlace] = useState<Place | null>(null);
  const [destDraft, setDestDraft] = useState<string | null>(null);
  const [piKrw, setPiKrw] = useState(FALLBACK_PI_KRW);
  const [piLive, setPiLive] = useState(false);
  const [fx, setFx] = useState<Fx>(FX_FALLBACK);
  const [account, setAccountState] = useState<PiAccount | null>(null);
  const [ledger, setLedger] = useState<Ledger>({});
  const scroller = useRef<HTMLDivElement | null>(null);

  /* load persisted state once */
  useEffect(() => {
    try {
      const l = localStorage.getItem(LS.lang);
      if (isLang(l)) setLang(l);
      const d = localStorage.getItem(LS.dest);
      if (d) setDestId(d);
      const o = localStorage.getItem(LS.origin);
      if (o) setOrigin(JSON.parse(o) as OriginPoint);
      const c = localStorage.getItem(LS.checks);
      if (c) setChecks(JSON.parse(c) as Record<string, boolean>);
      const p = localStorage.getItem(LS.pi);
      if (p) setPiMap(JSON.parse(p) as Record<string, boolean>);
      const u = localStorage.getItem(LS.user);
      if (u) setAccountState(JSON.parse(u) as PiAccount);
      const lg = localStorage.getItem(LS.ledger);
      if (lg) setLedger(JSON.parse(lg) as Ledger);
      const pl = localStorage.getItem(LS.place);
      if (pl) setPlanPlace(JSON.parse(pl) as Place);
    } catch {
      /* storage may be unavailable in private mode */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(LS.lang, lang);
      localStorage.setItem(LS.dest, destId);
      localStorage.setItem(LS.origin, JSON.stringify(origin));
      localStorage.setItem(LS.checks, JSON.stringify(checks));
      localStorage.setItem(LS.pi, JSON.stringify(piMap));
      localStorage.setItem(LS.ledger, JSON.stringify(ledger));
      if (account) localStorage.setItem(LS.user, JSON.stringify(account));
      else localStorage.removeItem(LS.user);
      if (planPlace) localStorage.setItem(LS.place, JSON.stringify(planPlace));
      else localStorage.removeItem(LS.place);
    } catch {
      /* ignore quota errors */
    }
    document.documentElement.lang = lang;
    document.documentElement.dir = "ltr";
  }, [hydrated, lang, destId, origin, checks, piMap, ledger, account, planPlace]);

  /* Pi SDK — Pi Browser에서 스크립트가 붙으면 Pi.init({version:"2.0"}) */
  useEffect(() => {
    initPiWhenReady();
  }, []);

  /* live π ⇄ KRW rate + FX rates for the 12 local currencies */
  useEffect(() => {
    let alive = true;
    fetch("/api/pi-price")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { piKrw?: number; usdKrw?: number; rates?: Record<string, number>; ok?: boolean } | null) => {
        if (!alive || !d) return;
        if (typeof d.piKrw === "number" && d.piKrw > 0) setPiKrw(d.piKrw);
        setPiLive(!!d.ok);
        if (d.rates && typeof d.usdKrw === "number" && d.usdKrw > 0) setFx({ rates: d.rates, usdKrw: d.usdKrw });
      })
      .catch(() => {
        /* fallback rates stay */
      });
    return () => {
      alive = false;
    };
  }, []);

  const t = useMemo(() => makeT(lang), [lang]);
  const dest = getDest(destId);
  /** 일정·프리미엄 잠금 키 — 검색 도시는 place:<id> 로 따로 저장된다 */
  const planKey = planPlace ? `place:${planPlace.id}` : destId;

  const money = useCallback((krw: number) => fmtLocalMoney(lang, krw, fx), [lang, fx]);
  const moneyRange = useCallback((low: number, high: number) => fmtLocalRange(lang, low, high, fx), [lang, fx]);
  const piRateText = useMemo(() => fmtPiRate(lang, piKrw, fx), [lang, piKrw, fx]);

  const originName = useMemo(
    () => origin.q ?? (origin.id === "geo" ? t("home.current") : pickL(lang, origin.label)),
    [origin, lang, t]
  );

  const setAccount = useCallback((a: PiAccount | null) => {
    setAccountState(a);
    if (!a) return;
    /* 로그인 전에 모은 포인트는 새 계정으로 이어받는다 */
    setLedger((prev) => {
      const guest = prev.guest;
      if (!guest || prev[a.uid]) return prev;
      if (!guest.points && !guest.last) return prev;
      return { ...prev, [a.uid]: guest, guest: { points: 0, last: "", streak: 0 } };
    });
  }, []);
  const openSheet = useCallback((s: SheetName) => setSheet(s), []);
  const openLogin = useCallback(() => setSheet("login"), []);
  const toggleCheck = useCallback((country: string, item: PrepItemKey) => {
    setChecks((prev) => {
      const key = `${country}:${item}`;
      return { ...prev, [key]: !prev[key] };
    });
  }, []);
  const resetChecks = useCallback(() => setChecks({}), []);
  const unlockPi = useCallback(() => setPiMap((prev) => ({ ...prev, [planKey]: true })), [planKey]);

  /* ---- 포인트: π 계정이 있으면 계정별, 없으면 guest 로 이 기기에 저장 ---- */
  const ledgerKey = account?.uid ?? "guest";
  const entry = ledger[ledgerKey] ?? { points: 0, last: "", streak: 0 };
  const checkedInToday = entry.last === today();

  const checkIn = useCallback(() => {
    const now = today();
    const yest = yesterday();
    setLedger((prev) => {
      const cur = prev[ledgerKey] ?? { points: 0, last: "", streak: 0 };
      if (cur.last === now) return prev;
      const streak = cur.last === yest ? cur.streak + 1 : 1;
      return { ...prev, [ledgerKey]: { points: cur.points + CHECKIN_POINTS, last: now, streak } };
    });
  }, [ledgerKey]);

  const spendPoints = useCallback(() => {
    const cur = ledger[ledgerKey];
    if (!cur || cur.points < POINTS_COST) return false;
    setLedger((prev) => ({
      ...prev,
      [ledgerKey]: { ...(prev[ledgerKey] ?? { last: "", streak: 0 }), points: (prev[ledgerKey]?.points ?? 0) - POINTS_COST },
    }));
    setPiMap((prev) => ({ ...prev, [planKey]: true }));
    return true;
  }, [ledger, ledgerKey, planKey]);

  const savedPlans = Object.values(piMap).filter(Boolean).length;

  const changeTab = (next: TabName) => {
    setTab(next);
    setView("tabs");
    setCustomPlace(null);
    scroller.current?.scrollTo({ top: 0 });
  };

  const openRoute = useCallback((id?: string, mode?: RouteMode) => {
    if (id) {
      setDestId(id);
      setPlanPlace(null);
    }
    setCustomPlace(null);
    setDestDraft(null);
    setRouteMode(mode ?? "transit");
    setView("route");
    scroller.current?.scrollTo({ top: 0 });
  }, []);

  const openCustomRoute = useCallback((label: string) => {
    setCustomPlace({ id: `text:${label}`, name: label, src: "text" });
    setDestDraft(null);
    setRouteMode("transit");
    setView("route");
    scroller.current?.scrollTo({ top: 0 });
  }, []);

  const openPlace = useCallback((p: Place) => {
    setCustomPlace(p);
    /* 좌표가 있는 검색 결과만 일정·마이 탭의 기준 여행지로 삼키다 */
    if (typeof p.lat === "number" && typeof p.lon === "number") setPlanPlace(p);
    setDestDraft(null);
    setRouteMode("transit");
    setView("route");
    scroller.current?.scrollTo({ top: 0 });
  }, []);

  /** 검색어를 서버 지오코딩으로 좌표까지 붙여 연다 (실패하면 링크용 텍스트만) */
  const openPlaceQuery = useCallback(
    (raw: string) => {
      const q = raw.trim();
      if (!q) return;
      setDestDraft(null);
      fetch(`/api/places/search?q=${encodeURIComponent(q)}&lang=${lang}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d: { items?: Place[] } | null) => {
          const items = d?.items ?? [];
          const exact = items.find((i) => i.name.trim() === q);
          const hit = exact ?? items[0];
          openPlace(hit ?? { id: `text:${q}`, name: q, src: "text" });
        })
        .catch(() => openPlace({ id: `text:${q}`, name: q, src: "text" }));
    },
    [lang, openPlace]
  );

  const ctx: AppCtx = {
    lang,
    t,
    dest,
    origin,
    originName,
    geoNote: geoOk ? t("home.geoOk") : t("home.geoDenied"),
    destDraft,
    setDestDraft,
    piKrw,
    piLive,
    piRateText,
    money,
    moneyRange,
    setTab: changeTab,
    setDestId,
    openSheet,
    checks,
    toggleCheck,
    piUnlocked: !!piMap[planKey],
    unlockPi,
    planPlace,
    planKey,
    resetChecks,
    setOrigin: (o) => {
      setOrigin(o);
      setGeoOk(o.id === "geo");
    },
    openRoute,
    openCustomRoute,
    openPlace,
    openPlaceQuery,
    account,
    setAccount,
    openLogin,
    savedPlans,
    points: entry.points,
    attendance: { last: entry.last, streak: entry.streak },
    checkedInToday,
    checkIn,
    pointsCost: POINTS_COST,
    spendPoints,
  };

  const title = t("hero.title");
  const weight = [...title].reduce((a, ch) => a + (/[\u3000-\u9fff\uac00-\ud7af]/.test(ch) ? 1 : 0.56), 0);
  const titleSize = Math.max(19, Math.min(35, Math.floor((248 / Math.max(weight, 1)) * 10) / 10));

  return (
    <div className="stage">
      <div className="app">
        <div className="scroll" ref={scroller}>
          {view === "route" ? (
            <RouteView
              ctx={ctx}
              dest={dest}
              mode={routeMode}
              setMode={setRouteMode}
              custom={customPlace}
              onBack={() => {
                setView("tabs");
                setCustomPlace(null);
                scroller.current?.scrollTo({ top: 0 });
              }}
            />
          ) : (
            <>
              {tab === "home" ? (
                <>
                  <div className="hero">
                    <div className="heroTop">
                      <span className="pibadge">
                        <i className="picoin">π</i>
                        <span className="pival">{t("price.onePi", { v: piRateText })}</span>
                        <i className={`plive ${piLive ? "" : "dim"}`} />
                        <span className="plivetx">{piLive ? t("price.live") : t("price.ref")}</span>
                      </span>
                      <span className="topright">
                        <AccountChip ctx={ctx} />
                        <button className="glass lang" type="button" onClick={() => setSheet("lang")} aria-label={t("lang.title")}>
                          <Icon name="globe" size={12} />
                          <span className="langtxt">{LANG_META[lang].code}</span>
                          <Icon name="down" size={9} />
                        </button>
                        <button
                          className="glass bell"
                          type="button"
                          onClick={() => setSheet("status")}
                          aria-label={t("price.live")}
                        >
                          <Icon name="bell" size={15} />
                        </button>
                      </span>
                    </div>
                    <div className="titleblock">
                      <span className="title3d" style={{ fontSize: `${titleSize}px` }}>
                        <span className="t3 dark" aria-hidden="true">
                          {title}
                        </span>
                        <span className="t3 gold">{title}</span>
                        <span className="t3 gloss" aria-hidden="true">
                          {title}
                        </span>
                        <span className="t3 hi" aria-hidden="true">
                          {title}
                        </span>
                      </span>
                      <span className="tag">
                        <span className="tag1">{t("hero.sub1")}</span>
                        <span className="tag2">
                          {t("hero.sub2")}
                          <svg className="brush" width="118" height="9" viewBox="0 0 118 9" preserveAspectRatio="none" aria-hidden="true">
                            <path d="M2 6.4C26 2.6 62 2 116 4.2" stroke="#FFC61E" strokeWidth="4.6" strokeLinecap="round" fill="none" />
                          </svg>
                        </span>
                      </span>
                    </div>
                    <div className="herofade" />
                  </div>
                  <HomeTab ctx={ctx} />
                </>
              ) : null}

              {tab !== "home" ? (
                <>
                  <div className="slimtop">
                    <span className="brandmini">
                      <span className="logo">
                        <Icon name="plane" size={13} />
                      </span>
                      <b>{t("app.name")}</b>
                    </span>
                    <span className="slimright">
                      <AccountChip ctx={ctx} small />
                      <button className="glass lang sm" type="button" onClick={() => setSheet("lang")} aria-label={t("lang.title")}>
                        <Icon name="globe" size={11} />
                        <span className="langtxt">{LANG_META[lang].code}</span>
                      </button>
                      <button className="glass bell sm" type="button" onClick={() => setSheet("status")} aria-label={t("price.live")}>
                        <Icon name="bell" size={13} />
                      </button>
                    </span>
                  </div>
                  {tab === "explore" ? <ExploreTab ctx={ctx} /> : null}
                  {tab === "plan" ? <PlanTab ctx={ctx} /> : null}
                  {tab === "my" ? <MyTab ctx={ctx} /> : null}
                </>
              ) : null}
            </>
          )}
        </div>

        {view === "tabs" ? (
          <nav className="nav" aria-label={t("app.name")}>
            {TABS.map((x) => (
              <button
                key={x.id}
                className={`ntab ${tab === x.id ? "on" : ""}`}
                onClick={() => changeTab(x.id)}
                type="button"
                aria-current={tab === x.id ? "page" : undefined}
              >
                <span className="nicon">
                  <Icon name={x.icon} size={18} />
                </span>
                <b>{t(`nav.${x.id}` as const)}</b>
              </button>
            ))}
          </nav>
        ) : null}

        <LangSheet open={sheet === "lang"} onClose={() => setSheet(null)} lang={lang} setLang={setLang} />
        <PlaceSheet
          ctx={ctx}
          open={sheet === "dest" || sheet === "origin"}
          mode={sheet === "origin" ? "origin" : "dest"}
          onClose={() => setSheet(null)}
        />
        <PrepSheet ctx={ctx} open={sheet === "prep"} onClose={() => setSheet(null)} />
        <PiSheet ctx={ctx} open={sheet === "pi"} onClose={() => setSheet(null)} />
        <StatusSheet ctx={ctx} open={sheet === "status"} onClose={() => setSheet(null)} />
        <LoginSheet ctx={ctx} open={sheet === "login"} onClose={() => setSheet(null)} />
      </div>
    </div>
  );
}
