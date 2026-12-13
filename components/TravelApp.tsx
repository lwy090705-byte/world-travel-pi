"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Icon from "./Icons";
import { ExploreTab, HomeTab, MyTab, PlanTab, RouteView } from "./tabs";
import type { AppCtx, OriginPoint, RouteMode, SheetName, TabName } from "./context";
import { LangSheet, PiSheet, PlaceSheet, PrepSheet, StatusSheet } from "./sheets";
import { LANG_META, isLang, makeT, type Lang } from "@/lib/i18n";
import { ORIGINS } from "@/lib/links";
import { getDest } from "@/lib/data/destinations";
import type { Place } from "@/lib/place";
import type { PrepItemKey } from "@/lib/types";

const LS = {
  lang: "wt_lang_v1",
  dest: "wt_dest_v1",
  origin: "wt_origin_v1",
  checks: "wt_checks_v1",
  pi: "wt_pi_v1",
};

const DEFAULT_ORIGIN: OriginPoint = { ...ORIGINS[0], label: { ko: "수원 인계동", en: "Suwon Ingye-dong" } };
const FALLBACK_PI_KRW = 75;

const TABS: { id: TabName; icon: "home" | "search" | "cal" | "user" }[] = [
  { id: "home", icon: "home" },
  { id: "explore", icon: "search" },
  { id: "plan", icon: "cal" },
  { id: "my", icon: "user" },
];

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
  const [destDraft, setDestDraft] = useState<string | null>(null);
  const [piKrw, setPiKrw] = useState(FALLBACK_PI_KRW);
  const [piLive, setPiLive] = useState(false);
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
    } catch {
      /* ignore quota errors */
    }
    document.documentElement.lang = lang;
    document.documentElement.dir = "ltr";
  }, [hydrated, lang, destId, origin, checks, piMap]);

  /* live π ⇄ KRW rate */
  useEffect(() => {
    let alive = true;
    fetch("/api/pi-price")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { piKrw?: number; ok?: boolean } | null) => {
        if (!alive || !d) return;
        if (typeof d.piKrw === "number" && d.piKrw > 0) setPiKrw(d.piKrw);
        setPiLive(!!d.ok);
      })
      .catch(() => {
        /* fallback rate stays */
      });
    return () => {
      alive = false;
    };
  }, []);

  const t = useMemo(() => makeT(lang), [lang]);
  const dest = getDest(destId);

  const openSheet = useCallback((s: SheetName) => setSheet(s), []);
  const toggleCheck = useCallback((country: string, item: PrepItemKey) => {
    setChecks((prev) => {
      const key = `${country}:${item}`;
      return { ...prev, [key]: !prev[key] };
    });
  }, []);
  const resetChecks = useCallback(() => setChecks({}), []);
  const unlockPi = useCallback(() => setPiMap((prev) => ({ ...prev, [destId]: true })), [destId]);

  const changeTab = (next: TabName) => {
    setTab(next);
    setView("tabs");
    setCustomPlace(null);
    scroller.current?.scrollTo({ top: 0 });
  };

  const openRoute = useCallback((id?: string, mode?: RouteMode) => {
    if (id) setDestId(id);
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
          const hit = d?.items?.[0];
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
    geoNote: geoOk ? t("home.geoOk") : t("home.geoDenied"),
    destDraft,
    setDestDraft,
    piKrw,
    piLive,
    setTab: changeTab,
    setDestId,
    openSheet,
    checks,
    toggleCheck,
    piUnlocked: !!piMap[destId],
    unlockPi,
    resetChecks,
    setOrigin: (o) => {
      setOrigin(o);
      setGeoOk(o.id === "geo");
    },
    openRoute,
    openCustomRoute,
    openPlace,
    openPlaceQuery,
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
                        <span className="pival">{t("price.onePi", { v: Math.round(piKrw) })}</span>
                        <i className={`plive ${piLive ? "" : "dim"}`} />
                        <span className="plivetx">{piLive ? t("price.live") : t("price.ref")}</span>
                      </span>
                      <button className="glass lang" type="button" onClick={() => setSheet("lang")} aria-label={t("lang.title")}>
                        <Icon name="globe" size={12} />
                        <span className="langtxt">
                          {LANG_META[lang].name.length > 10 ? LANG_META[lang].code : LANG_META[lang].name}
                        </span>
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
                      <span className="pimin">
                        <i>π</i>
                        {t("price.onePi", { v: Math.round(piKrw) })}
                      </span>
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
      </div>
    </div>
  );
}
