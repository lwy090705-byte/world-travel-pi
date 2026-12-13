"use client";

import { useMemo, useState } from "react";
import Icon from "./Icons";
import { CheckRow, Flag, Sheet, Stat } from "./ui";
import { DESTINATIONS, getDest } from "@/lib/data/destinations";
import { PREP_WHY } from "@/lib/data/prep";
import { LANG_META, LANGS, type Lang } from "@/lib/i18n";
import { fmtDuration, fmtMoney, pickBi } from "@/lib/format";
import { ORIGINS, googlePlace } from "@/lib/links";
import { inPiBrowser, unlockWithPi } from "@/lib/pi";
import type { AppCtx } from "./context";


/* ------------------------------------------------------------------ LANG */
export function LangSheet({
  open,
  onClose,
  lang,
  setLang,
}: {
  open: boolean;
  onClose: () => void;
  lang: Lang;
  setLang: (l: Lang) => void;
}) {
  return (
    <Sheet open={open} onClose={onClose} title={LANG_META[lang].name === "한국어" ? "언어 선택" : "Language"} className="langsheet">
      <div className="langgrid">
        {LANGS.map((l) => (
          <button
            key={l}
            className={`langrow ${l === lang ? "on" : ""}`}
            onClick={() => {
              setLang(l);
              onClose();
            }}
            type="button"
          >
            <span className="code">{LANG_META[l].code}</span>
            <span className="nm">{LANG_META[l].name}</span>
            <span className="chk">{l === lang ? <Icon name="check" size={13} /> : null}</span>
          </button>
        ))}
      </div>
      <p className="section-note" style={{ marginTop: 12 }}>
        {lang === "ko" ? "12개국어로 여행 정보를 볼 수 있어요" : "Travel info in 12 languages"}
      </p>
    </Sheet>
  );
}

/* ---------------------------------------------------------------- PICKER */
export function PickerSheet({
  ctx,
  open,
  mode,
  onClose,
  applyOrigin,
}: {
  ctx: AppCtx;
  open: boolean;
  mode: "dest" | "origin";
  onClose: () => void;
  applyOrigin: (o: { id: string; label: { ko: string; en: string }; lat: number; lng: number }) => void;
}) {
  const { t, lang, dest, setDestId, origin } = ctx;
  const [q, setQ] = useState("");

  const list = useMemo(() => {
    const base = DESTINATIONS;
    if (!q.trim()) return base;
    const s = q.trim().toLowerCase();
    return base.filter((d) =>
      [d.name.ko, d.name.en, ...Object.values(d.name)].some((n) => n.toLowerCase().includes(s))
    );
  }, [q]);

  const title = mode === "dest" ? t("home.pickDest") : t("home.pickOrigin");

  return (
    <Sheet open={open} onClose={onClose} title={title}>
      <div className="searchinput">
        <Icon name="search" size={15} />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={mode === "dest" ? t("home.placeholder") : t("home.pickOrigin")}
          aria-label={t("common.search")}
        />
      </div>

      {mode === "origin" ? (
        <div className="destlist">
          <button
            className="destrow"
            onClick={() => {
              applyOrigin({ ...ORIGINS[0], label: { ko: "현재 위치", en: "Current location" } });
              if (typeof navigator !== "undefined" && navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(
                  (pos) => {
                    applyOrigin({
                      id: "geo",
                      label: { ko: "현재 위치", en: "Current location" },
                      lat: pos.coords.latitude,
                      lng: pos.coords.longitude,
                    });
                  },
                  () => applyOrigin(ORIGINS[0]),
                  { timeout: 4000 }
                );
              }
              onClose();
            }}
            type="button"
          >
            <span
              style={{
                width: 54,
                height: 44,
                borderRadius: 10,
                background: "#eaf1ff",
                display: "grid",
                placeItems: "center",
                color: "var(--blue)",
                flex: "0 0 auto",
              }}
            >
              <Icon name="pin" size={20} />
            </span>
            <span style={{ minWidth: 0 }}>
              <span className="nm">{t("home.current")}</span>
              <span className="sb">{t("home.nearby")}</span>
            </span>
          </button>
          {ORIGINS.map((o) => (
            <button
              key={o.id}
              className="destrow"
              onClick={() => {
                applyOrigin(o);
                onClose();
              }}
              type="button"
            >
              <span
                style={{
                  width: 54,
                  height: 44,
                  borderRadius: 10,
                  background: "#f2f5fa",
                  display: "grid",
                  placeItems: "center",
                  color: "#46536a",
                  flex: "0 0 auto",
                }}
              >
                <Icon name="map" size={18} />
              </span>
              <span style={{ minWidth: 0 }}>
                <span className="nm">{pickBi(lang, o.label)}</span>
                <span className="sb">
                  {o.lat.toFixed(3)}, {o.lng.toFixed(3)}
                </span>
              </span>
              {origin.id === o.id ? <span className="rt">✓</span> : null}
            </button>
          ))}
        </div>
      ) : (
        <div className="destlist">
          {list.map((d) => (
            <button
              key={d.id}
              className="destrow"
              onClick={() => {
                setDestId(d.id);
                onClose();
              }}
              type="button"
            >
              <img src={d.image} alt={d.name[lang] || d.name.en} loading="lazy" />
              <span style={{ minWidth: 0 }}>
                <span className="nm">
                  <Flag code={d.country} /> {d.name[lang] || d.name.en}
                </span>
                <span className="sb">
                  {t(`country.${d.country}`)} · {t(`home.${d.trip}` as const)} ·{" "}
                  {fmtMoney(lang, d.transitFare, "KRW")}~
                </span>
              </span>
              {dest.id === d.id ? <span className="rt">✓</span> : null}
            </button>
          ))}
        </div>
      )}
    </Sheet>
  );
}

/* ------------------------------------------------------------ DEST DETAIL */
export function DestSheet({ ctx, open, onClose }: { ctx: AppCtx; open: boolean; onClose: () => void }) {
  const { t, lang, dest, checks, toggleCheck, piUnlocked } = ctx;
  const done = dest.prep.filter((i) => checks[`${dest.country}:${i}`]).length;
  const name = dest.name[lang] || dest.name.en;

  return (
    <Sheet open={open} onClose={onClose} title={t("dest.title")}>
      <div className="desthero">
        <img src={dest.image} alt={name} />
        <span className="shade" />
        <span className="bd">
          <span className="flag">
            <Flag code={dest.country} /> {t(`country.${dest.country}`)}
            {dest.flightMin ? ` · ${t("dest.flight")} ${fmtDuration(dest.flightMin, { hour: t("common.hour"), min: t("common.min") })}` : ""}
          </span>
          <span className="nm">{name}</span>
          <span className="tg">{dest.tagline[lang] || dest.tagline.en}</span>
        </span>
      </div>

      <div className="deststats">
        <Stat k={t("dest.km")} v={dest.driveKm > 0 ? `${dest.driveKm}${t("common.km")}` : "—"} />
        <Stat k={t("dest.min")} v={fmtDuration(dest.transitMin, { hour: t("common.hour"), min: t("common.min") })} />
        <Stat k={t("dest.fare")} v={`${fmtMoney(lang, dest.transitFare, "KRW")}~`} />
      </div>

      <div className="quickgrid">
        <button
          className="quick"
          onClick={() => {
            ctx.setTab("transit");
            onClose();
          }}
          type="button"
        >
          <span className="ic">
            <Icon name="bus" size={16} />
          </span>
          <span className="nm">{t("dest.transit")}</span>
        </button>
        <button
          className="quick"
          onClick={() => {
            ctx.setTab("drive");
            onClose();
          }}
          type="button"
        >
          <span className="ic">
            <Icon name="car" size={16} />
          </span>
          <span className="nm">{t("dest.drive")}</span>
        </button>
        <button
          className="quick"
          onClick={() => {
            ctx.setTab("stay");
            onClose();
          }}
          type="button"
        >
          <span className="ic">
            <Icon name="food" size={16} />
          </span>
          <span className="nm">{t("dest.stay")}</span>
        </button>
      </div>

      <div className="section-head">
        <div className="t">
          <Icon name="shield" size={13} />
          {t("dest.prepTitle")}
        </div>
        <span className="more">
          {done}/{dest.prep.length}
        </span>
      </div>
      <div className="checklist card">
        {dest.prep.slice(0, 3).map((item) => (
          <CheckRow
            key={item}
            on={!!checks[`${dest.country}:${item}`]}
            name={t(`item.${item}` as const)}
            why={t(PREP_WHY[dest.country][item])}
            onToggle={() => toggleCheck(dest.country, item)}
          />
        ))}
      </div>
      <div className="stickyfoot">
        <button className="btn primary block" onClick={() => { onClose(); ctx.openSheet("prep"); }} type="button">
          <Icon name="check" size={14} />
          {t("prep.open")}
        </button>
      </div>

      <button className="piband" onClick={() => ctx.openSheet("pi")} type="button">
        <span className="pi-mark">π</span>
        <span className="kick">{t("pi.kick")}</span>
        <span className="ti">{t("pi.title")}</span>
        <span className="ds">{piUnlocked ? t("pi.restore") : t("pi.desc")}</span>
        <span className="foot">
          <span className="price num">{t("pi.price")}</span>
          <span className="go">
            {piUnlocked ? t("pi.unlocked") : t("pi.unlock")}
            <Icon name="chev" size={9} />
          </span>
        </span>
      </button>
      <p className="datanote">{t("footer.note")}</p>
    </Sheet>
  );
}

/* ------------------------------------------------------------------ PREP */
export function PrepSheet({ ctx, open, onClose }: { ctx: AppCtx; open: boolean; onClose: () => void }) {
  const { t, lang, dest, checks, toggleCheck, resetChecks } = ctx;
  const done = dest.prep.filter((i) => checks[`${dest.country}:${i}`]).length;
  const total = dest.prep.length;
  const pct = total ? (done / total) * 100 : 0;

  return (
    <Sheet open={open} onClose={onClose} title={t("prep.title")} className="prepsheet">
      <div className="top">
        <div className="kick">
          <Icon name="shield" size={11} /> {t("prep.kick")}
        </div>
        <div className="ti">
          <Flag code={dest.country} /> {t(`country.${dest.country}`)} · {t(dest.kind === "overseas" ? "prep.overseas" : "prep.domestic")}
        </div>
        <div className="ds">{t("prep.sub", { country: t(`country.${dest.country}`) })}</div>
        <div className="progress">
          <i style={{ width: `${pct}%` }} />
        </div>
        <div className="cnt">
          <span>{t("prep.progress", { done, total })}</span>
          <span>{done === total && total > 0 ? t("prep.allDone") : t("prep.items", { n: total })}</span>
        </div>
      </div>

      <div className="checklist card">
        {dest.prep.map((item) => (
          <CheckRow
            key={item}
            on={!!checks[`${dest.country}:${item}`]}
            name={t(`item.${item}` as const)}
            why={t(PREP_WHY[dest.country][item])}
            onToggle={() => toggleCheck(dest.country, item)}
          />
        ))}
      </div>

      <div className="stickyfoot" style={{ display: "flex", gap: 8 }}>
        <span className="tiny" style={{ flex: 1 }}>
          {t("prep.saved")}
        </span>
        <button className="btn" onClick={resetChecks} type="button">
          {t("prep.reset")}
        </button>
      </div>
    </Sheet>
  );
}

/* -------------------------------------------------------------------- PI */
type PayState = "idle" | "paying" | "done" | "error" | "no_pi";

export function PiSheet({ ctx, open, onClose }: { ctx: AppCtx; open: boolean; onClose: () => void }) {
  const { t, lang, dest, piUnlocked, unlockPi } = ctx;
  const [state, setState] = useState<PayState>("idle");
  const name = dest.name[lang] || dest.name.en;
  const hasPi = typeof window !== "undefined" && inPiBrowser();

  const plans = [
    { title: t("pi.plan1"), desc: t("pi.plan1d"), spot: pickBi(lang, dest.piSpots[0]) },
    { title: t("pi.plan2"), desc: t("pi.plan2d"), spot: pickBi(lang, dest.piSpots[1]) },
    { title: t("pi.plan3"), desc: t("pi.plan3d"), spot: pickBi(lang, dest.piSpots[2]) },
  ];

  async function pay() {
    setState("paying");
    const r = await unlockWithPi(dest.id, `${name} premium plan`);
    if (r.ok) {
      setState("done");
      unlockPi();
    } else if (r.reason === "no_pi") {
      setState("no_pi");
    } else {
      setState("error");
    }
  }

  return (
    <Sheet open={open} onClose={onClose} title={t("pi.kick")} className="pisheet">
      <div className="hero">
        <span className="bigpi">π</span>
        <div className="kick">{t("pi.kick")}</div>
        <div className="ti">{t("pi.title")}</div>
        <div className="ds">{t("pi.desc")}</div>
        <div className="price num">
          <b>{t("pi.price")}</b>
          <small>{t("pi.priceNote")}</small>
        </div>
      </div>

      <div className="planlist card">
        <div className="planrow">
          <span className="plannum">1</span>
          <span style={{ minWidth: 0 }}>
            <span className="ti">{t("pi.benefit1")}</span>
            <span className="ds">
              {name} · {t("pi.plan1d")}
            </span>
          </span>
        </div>
        <div className="planrow">
          <span className="plannum">2</span>
          <span style={{ minWidth: 0 }}>
            <span className="ti">{t("pi.benefit2")}</span>
            <span className="ds">{t("pi.passDesc")}</span>
          </span>
        </div>
        <div className="planrow">
          <span className="plannum">3</span>
          <span style={{ minWidth: 0 }}>
            <span className="ti">{t("pi.benefit3")}</span>
            <span className="ds">{t("pi.premiumDesc")}</span>
          </span>
        </div>
      </div>

      <div className="section-head">
        <div className="t">
          <Icon name="spark" size={13} />
          {t("pi.preview")}
        </div>
        <span className="more">{piUnlocked ? t("pi.unlocked") : t("pi.lockedNote")}</span>
      </div>

      <div className={`planlist card ${piUnlocked ? "" : "locked"}`}>
        {plans.map((p, i) => (
          <div className="planrow" key={i}>
            <span className="plannum">{i + 1}</span>
            <span style={{ minWidth: 0 }}>
              <span className="ti">{p.title || t("common.day")}</span>
              <span className="ds">
                {p.spot} · {p.desc}
              </span>
            </span>
          </div>
        ))}
      </div>

      <div className="stickyfoot">
        {state === "done" || piUnlocked ? (
          <div className="pi-status ok">
            <Icon name="check" size={12} /> {t("pi.paid")}
          </div>
        ) : state === "no_pi" || !hasPi ? (
          <div className="pi-status warn">
            <b>{t("pi.needPi")}</b>
            <br />
            {t("pi.needPiDesc")}
          </div>
        ) : state === "error" ? (
          <div className="pi-status warn">{t("pi.failed")}</div>
        ) : null}

        <button
          className="btn primary block"
          style={{ marginTop: 9 }}
          onClick={pay}
          disabled={state === "paying" || piUnlocked}
          type="button"
        >
          <Icon name="wallet" size={15} />
          {state === "paying" ? t("pi.paying") : piUnlocked ? t("pi.unlocked") : t("pi.unlock")}
        </button>
        <div className="tiny" style={{ marginTop: 8, textAlign: "center" }}>
          {t("pi.demoMode")}
        </div>
      </div>
    </Sheet>
  );
}

export { getDest };
