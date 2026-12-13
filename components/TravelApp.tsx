"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Icon from "./Icons";
import { DriveTab, HomeTab, StayTab, TransitTab, tabLabel } from "./tabs";
import type { AppCtx, OriginPoint, SheetName, TabName } from "./context";
import { DestSheet, LangSheet, PiSheet, PickerSheet, PrepSheet } from "./sheets";
import { LANG_META, isLang, makeT, type Lang } from "@/lib/i18n";
import { ORIGINS } from "@/lib/links";
import { getDest } from "@/lib/data/destinations";
import type { PrepItemKey } from "@/lib/types";

const LS = {
  lang: "wt_lang_v1",
  dest: "wt_dest_v1",
  origin: "wt_origin_v1",
  checks: "wt_checks_v1",
  pi: "wt_pi_v1",
};

const DEFAULT_ORIGIN: OriginPoint = { ...ORIGINS[0], label: { ko: "수원 인계동", en: "Suwon Ingye-dong" } };

const TABS: { id: TabName; icon: "map" | "bus" | "car" | "bed" }[] = [
  { id: "home", icon: "map" },
  { id: "transit", icon: "bus" },
  { id: "drive", icon: "car" },
  { id: "stay", icon: "bed" },
];

export default function TravelApp() {
  const [lang, setLang] = useState<Lang>("ko");
  const [tab, setTab] = useState<TabName>("home");
  const [destId, setDestId] = useState("gangneung");
  const [origin, setOrigin] = useState<OriginPoint>(DEFAULT_ORIGIN);
  const [geoOk, setGeoOk] = useState(false);
  const [sheet, setSheet] = useState<SheetName | null>(null);
  const [checks, setChecks] = useState<Record<string, boolean>>({});
  const [piMap, setPiMap] = useState<Record<string, boolean>>({});
  const [hydrated, setHydrated] = useState(false);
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
      if (l && isLang(l)) setGeoOk(false);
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
  }, [hydrated, lang, destId, origin, checks, piMap]);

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

  const ctx: AppCtx = {
    lang,
    t,
    dest,
    origin,
    geoNote: geoOk ? t("home.geoOk") : t("home.geoDenied"),
    setTab,
    setDestId,
    openSheet,
    checks,
    toggleCheck,
    piUnlocked: !!piMap[destId],
    unlockPi,
    resetChecks,
  };

  const changeTab = (next: TabName) => {
    setTab(next);
    scroller.current?.scrollTo({ top: 0 });
  };


  return (
    <div className="stage">
      <div className="app">
        <div className="topwrap">
          <header className="hdr">
            <div className="brand">
              <span className="logo">
                <Icon name="plane" size={16} />
              </span>
              <b>{t("app.name")}</b>
              <span className="sub">{t("app.tag")}</span>
            </div>
            <div className="hright">
              <button className="langpill" onClick={() => setSheet("lang")} aria-label={t("lang.title")} type="button">
                <Icon name="globe" size={13} />
                <span title={LANG_META[lang].name}>
                  {LANG_META[lang].name.length > 10 ? LANG_META[lang].code : LANG_META[lang].name}
                </span>
                <Icon name="down" size={10} />
              </button>
            </div>
          </header>

          <nav className="tabs" aria-label={t("app.name")}>
            {TABS.map((x) => (
              <button
                key={x.id}
                className={`tab ${tab === x.id ? "on" : ""}`}
                onClick={() => changeTab(x.id)}
                type="button"
                aria-current={tab === x.id ? "page" : undefined}
              >
                <Icon name={x.icon} size={15} />
                <span>{tabLabel(t, x.id)}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="scroll" ref={scroller} key={tab}>
          {tab === "home" ? <HomeTab ctx={ctx} /> : null}
          {tab === "transit" ? <TransitTab ctx={ctx} /> : null}
          {tab === "drive" ? <DriveTab ctx={ctx} /> : null}
          {tab === "stay" ? <StayTab ctx={ctx} /> : null}
        </div>

        <LangSheet open={sheet === "lang"} onClose={() => setSheet(null)} lang={lang} setLang={setLang} />
        <PickerSheet
          ctx={ctx}
          open={sheet === "dest" || sheet === "origin"}
          mode={sheet === "origin" ? "origin" : "dest"}
          onClose={() => setSheet(null)}
          applyOrigin={(o) => {
            setOrigin(o);
            setGeoOk(o.id === "geo");
          }}
        />
        <DestSheet ctx={ctx} open={sheet === "destinfo"} onClose={() => setSheet(null)} />
        <PrepSheet ctx={ctx} open={sheet === "prep"} onClose={() => setSheet(null)} />
        <PiSheet ctx={ctx} open={sheet === "pi"} onClose={() => setSheet(null)} />
      </div>
    </div>
  );
}

