"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Icon from "./Icons";
import { Flag } from "./ui";
import { DESTINATIONS, exactDest as exactDestOf, matchDests } from "@/lib/data/destinations";
import { DICTS, LANGS, type Key } from "@/lib/i18n";
import { ORIGINS } from "@/lib/links";
import { pickBi, pickL } from "@/lib/format";
import { fallbackPhoto, type Place } from "@/lib/place";
import type { AppCtx, OriginPoint } from "./context";

const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, "");

export default function SearchCard({ ctx }: { ctx: AppCtx }) {
  const { t, lang, origin, originName, dest, setOrigin, setDestId, openRoute, openCustomRoute, openSheet, setDestDraft, openPlace, openPlaceQuery, money } = ctx;
  const [hits, setHits] = useState<Place[]>([]);
  const [loading, setLoading] = useState(false);
  const originText = originName;
  const destText = dest.name[lang] || dest.name.en;

  const [open, setOpen] = useState<"from" | "to" | null>(null);
  const [from, setFrom] = useState(originText);
  const [to, setTo] = useState(destText);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const fromRef = useRef<HTMLInputElement | null>(null);
  const toRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open !== "from") setFrom(originText);
  }, [originText, open]);
  useEffect(() => {
    /* 여행지가 바뀌었을 때만 입력값을 맞춘다 (타이프 중인 글자는 유지) */
    setTo(destText);
    setDestDraft(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [destText]);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(null);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  const originOpts = useMemo(() => {
    const all: OriginPoint[] = [
      { id: "geo", label: { ko: "현재 위치", en: "Current location" }, lat: ORIGINS[0].lat, lng: ORIGINS[0].lng },
      ...ORIGINS,
    ];
    const q = norm(from);
    if (!q) return all;
    return all.filter((o) => norm(o.label.ko).includes(q) || norm(o.label.en).includes(q) || norm(o.id).includes(q));
  }, [from]);

  /* 국가 이름(12개국어)으로 검색하면 그 나라의 프리셋 도시도 함께 보여준다 */
  const countryDests = useMemo(() => {
    const q = norm(to);
    if (!q) return [] as typeof DESTINATIONS;
    const ccs = new Set<string>();
    for (const l of LANGS) {
      const dict = DICTS[l];
      for (const d of DESTINATIONS) {
        const nm = dict[`country.${d.country}` as Key];
        if (nm && norm(nm).includes(q)) ccs.add(d.country);
      }
    }
    return DESTINATIONS.filter((d) => ccs.has(d.country));
  }, [to]);

  const destMatches = useMemo(() => {
    if (!to.trim()) return DESTINATIONS.slice(0, 6);
    const seen = new Set<string>();
    const out: typeof DESTINATIONS = [];
    for (const d of [...matchDests(to), ...countryDests]) {
      if (seen.has(d.id)) continue;
      seen.add(d.id);
      out.push(d);
    }
    return out.slice(0, 9);
  }, [to, countryDests]);

  const exactMatch = exactDestOf(to);

  /* 전세계 지오코딩 — 프리셋에 없는 도시·국가도 실시간으로 찾는다 */
  useEffect(() => {
    const q = to.trim();
    if (open !== "to" || q.length < 1 || exactDestOf(q)) {
      setHits([]);
      setLoading(false);
      return;
    }
    let alive = true;
    setLoading(true);
    const timer = setTimeout(() => {
      fetch(`/api/places/search?q=${encodeURIComponent(q)}&lang=${lang}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d: { items?: Place[] } | null) => {
          if (alive) setHits(d?.items ?? []);
        })
        .catch(() => {
          if (alive) setHits([]);
        })
        .finally(() => {
          if (alive) setLoading(false);
        });
    }, 320);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [to, open, lang]);

  const dynamicHits = useMemo(
    () =>
      hits.filter(
        (h) => !DESTINATIONS.some((d) => norm(d.name[lang] || d.name.en) === norm(h.name) || norm(d.name.ko) === norm(h.name) || norm(d.name.en) === norm(h.name))
      ),
    [hits, lang]
  );

  function applyFromOption(o: OriginPoint) {
    if (o.id === "geo") {
      setOrigin({ ...ORIGINS[0], label: { ko: "현재 위치", en: "Current location" }, id: "geo" });
      if (typeof navigator !== "undefined" && navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (pos) =>
            setOrigin({
              id: "geo",
              label: { ko: "현재 위치", en: "Current location" },
              lat: pos.coords.latitude,
              lng: pos.coords.longitude,
            }),
          () => setOrigin({ ...ORIGINS[0], label: { ko: "현재 위치", en: "Current location" }, id: "geo" }),
          { timeout: 5000 }
        );
      }
    } else {
      setOrigin(o);
    }
    setOpen(null);
  }

  function applyFromText(v: string) {
    const s = v.trim();
    if (!s) return;
    setOrigin({ id: "custom", label: { ko: s, en: s }, lat: origin.lat, lng: origin.lng, q: s });
    setFrom(s);
    setOpen(null);
  }

  function applyDest(id: string) {
    setDestId(id);
    setDestDraft(null);
    setOpen(null);
    /* 프리셋을 고르면 바로 경로 화면으로 */
    openRoute(id);
  }

  function applyDestText(v: string) {
    const s = v.trim();
    if (!s) return;
    setTo(s);
    setDestDraft(null);
    setOpen(null);
    openPlaceQuery(s);
  }

  function applyPlace(h: Place) {
    setDestDraft(null);
    setOpen(null);
    openPlace(h);
  }

  function swap() {
    const prev = origin;
    setOrigin({ id: `dest-${dest.id}`, label: { ko: dest.name.ko, en: dest.name.en }, lat: dest.lat, lng: dest.lng });
    const back = DESTINATIONS.find((d) => d.id === prev.id);
    if (back) setDestId(back.id);
    else openCustomRoute(prev.q ?? (prev.id === "geo" ? t("home.current") : pickL(lang, prev.label)));
    setOpen(null);
  }

  const showFrom = open === "from";
  const showTo = open === "to";

  return (
    <div className="searchcard" ref={wrapRef}>
      <div className="rail">
        <i className="dot a" />
        <i className="dash" />
        <i className="dot b" />
      </div>
      <div className="fields">
        <div className={`frow ${showFrom ? "act" : ""}`}>
          <span className="lbl">{t("search.fromLabel")}</span>
          <div className="inwrap">
            <Icon name="search" size={12} className="sic" />
            <input
              ref={fromRef}
              value={from}
              onChange={(e) => {
                setFrom(e.target.value);
                setOpen("from");
              }}
              onFocus={() => setOpen("from")}
              onKeyDown={(e) => {
                if (e.key === "Enter") applyFromText(from);
                if (e.key === "Escape") setOpen(null);
              }}
              placeholder={t("search.fromPh")}
              aria-label={t("search.fromPh")}
              autoComplete="off"
              enterKeyHint="search"
            />
            {from ? (
              <button
                className="clr"
                type="button"
                aria-label={t("search.clear")}
                onClick={() => {
                  setFrom("");
                  setOpen("from");
                  fromRef.current?.focus();
                }}
              >
                <Icon name="close" size={9} />
              </button>
            ) : null}
          </div>
        </div>
        <span className="divider" />
        <div className={`frow big ${showTo ? "act" : ""}`}>
          <span className="lbl">{t("search.toLabel")}</span>
          <div className="inwrap">
            <Icon name="search" size={14} className="sic" />
            <input
              ref={toRef}
              value={to}
              onChange={(e) => {
                setTo(e.target.value);
                setDestDraft(e.target.value);
                setOpen("to");
              }}
              onFocus={() => setOpen("to")}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  const hit = exactDestOf(to);
                  if (hit) applyDest(hit.id);
                  else if (dynamicHits[0]) applyPlace(dynamicHits[0]);
                  else if (destMatches[0] && norm(destMatches[0].name[lang] || destMatches[0].name.en).startsWith(norm(to))) applyDest(destMatches[0].id);
                  else applyDestText(to);
                }
                if (e.key === "Escape") setOpen(null);
              }}
              placeholder={t("search.toPh")}
              aria-label={t("search.toPh")}
              autoComplete="off"
              enterKeyHint="search"
            />
            {to ? (
              <button
                className="clr"
                type="button"
                aria-label={t("search.clear")}
                onClick={() => {
                  setTo("");
                  setDestDraft(null);
                  setOpen("to");
                  toRef.current?.focus();
                }}
              >
                <Icon name="close" size={9} />
              </button>
            ) : null}
          </div>
        </div>
      </div>
      <button className="swapbtn" type="button" onClick={swap} aria-label={t("search.swap")}>
        <Icon name="swap" size={16} />
      </button>

      {open ? (
        <div className="acpanel" role="listbox" aria-label={open === "from" ? t("search.fromPh") : t("search.toPh")}>
          <div className="achead">
            <span>{open === "from" ? t("search.fromPh") : t("search.toPh")}</span>
            <button type="button" className="acclose" onClick={() => setOpen(null)} aria-label={t("common.close")}>
              <Icon name="close" size={11} />
            </button>
          </div>
          <div className="aclist">
            {open === "from" ? (
              <>
                {originOpts.map((o) => (
                  <button key={o.id} type="button" className="acrow" onClick={() => applyFromOption(o)}>
                    <span className="acico">{o.id === "geo" ? <Icon name="pin" size={14} /> : <Icon name="map" size={14} />}</span>
                    <span className="actx">
                      <b>{o.id === "geo" ? t("home.current") : pickL(lang, o.label)}</b>
                      <small>{o.id === "geo" ? t("home.nearby") : `${o.lat.toFixed(2)}, ${o.lng.toFixed(2)}`}</small>
                    </span>
                  </button>
                ))}
                {from.trim() ? (
                  <button type="button" className="acrow use" onClick={() => applyFromText(from)}>
                    <span className="acico">
                      <Icon name="search" size={14} />
                    </span>
                    <span className="actx">
                      <b>{t("search.useText", { q: from.trim() })}</b>
                      <small>{t("search.freeNote")}</small>
                    </span>
                  </button>
                ) : null}
              </>
            ) : (
              <>
                {destMatches.map((d) => (
                  <button key={d.id} type="button" className="acrow" onClick={() => applyDest(d.id)}>
                    <img className="acthumb" src={d.image} alt="" loading="lazy" />
                    <span className="actx">
                      <b>
                        <Flag code={d.country} /> {d.name[lang] || d.name.en}
                      </b>
                      <small>
                        {t(`country.${d.country}`)} · {t(`home.${d.trip}` as const)} · {money(d.transitFare)}~
                      </small>
                    </span>
                  </button>
                ))}
                {dynamicHits.length ? (
                  <>
                    <div className="achead sub">
                      <span>{t("search.worldwide")}</span>
                    </div>
                    {dynamicHits.map((h) => (
                      <button key={h.id} type="button" className="acrow" onClick={() => applyPlace(h)}>
                        <img
                          className="acthumb"
                          src={h.img || fallbackPhoto(h.cc)}
                          alt=""
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            const el = e.currentTarget;
                            el.onerror = null;
                            el.src = fallbackPhoto(h.cc);
                          }}
                        />
                        <span className="actx">
                          <b>
                            {h.cc ? <Flag code={h.cc} /> : <Icon name="pin" size={12} />} {h.name}
                          </b>
                          <small>{h.detail || (h.country && h.country !== h.name ? h.country : "")}</small>
                        </span>
                      </button>
                    ))}
                  </>
                ) : null}
                {loading ? <div className="acnote">{t("search.searching")}</div> : null}
                {!exactMatch && to.trim() && !dynamicHits.length && !loading ? (
                  <button type="button" className="acrow use" onClick={() => applyDestText(to)}>
                    <span className="acico">
                      <Icon name="search" size={14} />
                    </span>
                    <span className="actx">
                      <b>{t("search.useText", { q: to.trim() })}</b>
                      <small>{t("search.freeNote")}</small>
                    </span>
                  </button>
                ) : null}
              </>
            )}
          </div>
          <button className="acall" type="button" onClick={() => openSheet(open === "from" ? "origin" : "dest")}>
            {t("home.seeAll")} <Icon name="chev" size={9} />
          </button>
        </div>
      ) : null}
    </div>
  );
}
