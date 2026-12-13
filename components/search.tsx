"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Icon from "./Icons";
import { Flag } from "./ui";
import { DESTINATIONS } from "@/lib/data/destinations";
import { ORIGINS } from "@/lib/links";
import { fmtWon, pickBi } from "@/lib/format";
import type { AppCtx, OriginPoint } from "./context";

const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, "");

export default function SearchCard({ ctx }: { ctx: AppCtx }) {
  const { t, lang, origin, dest, setOrigin, setDestId, openCustomRoute, openSheet } = ctx;
  const originText = origin.q ?? pickBi(lang, origin.label);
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
    if (open !== "to") setTo(destText);
  }, [destText, open]);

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

  const destMatches = useMemo(() => {
    const q = norm(to);
    if (!q) return DESTINATIONS.slice(0, 6);
    return DESTINATIONS.filter((d) =>
      [d.name.ko, d.name.en, d.name.ja, d.name.zh, d.name.es, d.name.fr, d.name.de, d.name.pt, d.name.vi, d.name.th, d.name.id, d.name.ru, d.id]
        .some((n) => norm(n).includes(q))
    ).slice(0, 7);
  }, [to]);

  const exactDest = destMatches.some((d) => norm(d.name[lang] || d.name.en) === norm(to) || norm(d.name.ko) === norm(to) || norm(d.name.en) === norm(to));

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
    setOpen(null);
  }

  function applyDestText(v: string) {
    const s = v.trim();
    if (!s) return;
    setTo(s);
    setOpen(null);
    openCustomRoute(s);
  }

  function swap() {
    const prev = origin;
    setOrigin({ id: `dest-${dest.id}`, label: { ko: dest.name.ko, en: dest.name.en }, lat: dest.lat, lng: dest.lng });
    const back = DESTINATIONS.find((d) => d.id === prev.id);
    if (back) setDestId(back.id);
    else openCustomRoute(prev.q ?? pickBi(lang, prev.label));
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
                setOpen("to");
              }}
              onFocus={() => setOpen("to")}
              onKeyDown={(e) => {
                if (e.key === "Enter") (exactDest ? applyDest(destMatches[0].id) : applyDestText(to));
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
                      <b>{pickBi(lang, o.label)}</b>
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
                        {t(`country.${d.country}`)} · {t(`home.${d.trip}` as const)} · {fmtWon(lang, d.transitFare)}~
                      </small>
                    </span>
                  </button>
                ))}
                {!exactDest && to.trim() ? (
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
