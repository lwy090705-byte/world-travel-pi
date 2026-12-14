"use client";

import { useMemo, useState } from "react";
import Icon from "./Icons";
import { CheckRow, Flag, Sheet } from "./ui";
import { DESTINATIONS } from "@/lib/data/destinations";
import { prepWhyKey } from "@/lib/data/prep";
import { LANG_META, LANGS, type Lang } from "@/lib/i18n";
import { pickBi, pickL } from "@/lib/format";
import { ORIGINS } from "@/lib/links";
import { authenticatePi, inPiBrowser, unlockWithPi, usePiReady } from "@/lib/pi";
import type { AppCtx, OriginPoint } from "./context";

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
            <span className="lcode">{LANG_META[l].code}</span>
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

/* ----------------------------------------------------------------- PICKER */
export function PlaceSheet({
  ctx,
  open,
  mode,
  onClose,
}: {
  ctx: AppCtx;
  open: boolean;
  mode: "dest" | "origin";
  onClose: () => void;
}) {
  const { t, lang, dest, setDestId, origin, setOrigin, openPlaceQuery, openRoute } = ctx;
  const [q, setQ] = useState("");

  const list = useMemo(() => {
    if (!q.trim()) return DESTINATIONS;
    const s = q.trim().toLowerCase();
    return DESTINATIONS.filter((d) =>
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
          placeholder={mode === "dest" ? t("search.toPh") : t("search.fromPh")}
          aria-label={t("common.search")}
        />
      </div>

      {mode === "origin" ? (
        <div className="destlist">
          <button
            className="destrow"
            onClick={() => {
              setOrigin({ ...ORIGINS[0], label: { ko: "현재 위치", en: "Current location" }, id: "geo" });
              if (typeof navigator !== "undefined" && navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(
                  (pos) => {
                    setOrigin({
                      id: "geo",
                      label: { ko: "현재 위치", en: "Current location" },
                      lat: pos.coords.latitude,
                      lng: pos.coords.longitude,
                    });
                  },
                  () => setOrigin({ ...ORIGINS[0], label: { ko: "현재 위치", en: "Current location" }, id: "geo" }),
                  { timeout: 5000 }
                );
              }
              onClose();
            }}
            type="button"
          >
            <span className="drico blue">
              <Icon name="pin" size={18} />
            </span>
            <span className="drtx">
              <span className="nm">{t("home.current")}</span>
              <span className="sb">{t("home.nearby")}</span>
            </span>
          </button>
          {ORIGINS.map((o: OriginPoint) => (
            <button
              key={o.id}
              className="destrow"
              onClick={() => {
                setOrigin(o);
                onClose();
              }}
              type="button"
            >
              <span className="drico">
                <Icon name="map" size={17} />
              </span>
              <span className="drtx">
                <span className="nm">{pickL(lang, o.label)}</span>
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
          {q.trim() && !list.some((d) => (d.name[lang] || d.name.en).toLowerCase() === q.trim().toLowerCase()) ? (
            <button
              className="destrow use"
              onClick={() => {
                openPlaceQuery(q.trim());
                onClose();
              }}
              type="button"
            >
              <span className="drico blue">
                <Icon name="search" size={17} />
              </span>
              <span className="drtx">
                <span className="nm">{t("search.useText", { q: q.trim() })}</span>
                <span className="sb">{t("search.freeNote")}</span>
              </span>
              <span className="rt">
                <Icon name="chev" size={10} />
              </span>
            </button>
          ) : null}
          {list.map((d) => (
            <button
              key={d.id}
              className="destrow"
              onClick={() => {
                setDestId(d.id);
                onClose();
                openRoute(d.id);
              }}
              type="button"
            >
              <img src={d.image} alt={d.name[lang] || d.name.en} loading="lazy" />
              <span className="drtx">
                <span className="nm">
                  <Flag code={d.country} /> {d.name[lang] || d.name.en}
                </span>
                <span className="sb">
                  {t(`country.${d.country}` as const)} · {t(`home.${d.trip}` as const)} · {ctx.money(d.transitFare)}~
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

/* ------------------------------------------------------------------- PREP */
export function PrepSheet({ ctx, open, onClose }: { ctx: AppCtx; open: boolean; onClose: () => void }) {
  const { t, lang, dest, checks, toggleCheck, resetChecks } = ctx;
  const done = dest.prep.filter((i) => checks[`${dest.country}:${i}`]).length;
  const total = dest.prep.length;
  const pct = total ? (done / total) * 100 : 0;

  return (
    <Sheet open={open} onClose={onClose} title={t("prep.title")} className="prepsheet">
      <div className="prephero flat">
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
            why={t(prepWhyKey(dest.country, item))}
            onToggle={() => toggleCheck(dest.country, item)}
          />
        ))}
      </div>

      <div className="prepfoot">
        <span className="tiny">{t("prep.saved")}</span>
        <button className="btn" onClick={resetChecks} type="button">
          {t("prep.reset")}
        </button>
      </div>
    </Sheet>
  );
}

/* --------------------------------------------------------------------- PI */
type PayState = "idle" | "paying" | "done" | "error" | "no_pi";

export function PiSheet({ ctx, open, onClose }: { ctx: AppCtx; open: boolean; onClose: () => void }) {
  const { t, lang, dest, planPlace, planKey, piUnlocked, unlockPi } = ctx;
  const [state, setState] = useState<PayState>("idle");
  const [msg, setMsg] = useState("");
  const name = planPlace ? planPlace.name : dest.name[lang] || dest.name.en;
  const hasPi = usePiReady();

  const spots = planPlace
    ? [t("plan.spotCenter"), t("plan.spotNature"), t("plan.spotMarket")]
    : dest.piSpots.slice(0, 3).map((s) => pickBi(lang, s));
  const planKeys = ["pi.plan1", "pi.plan2", "pi.plan3"] as const;
  const planDescs = ["pi.plan1d", "pi.plan2d", "pi.plan3d"] as const;
  const plans = planKeys.map((k, i) => ({
    title: t(k),
    desc: t(planDescs[i]),
    spot: spots[i % Math.max(1, spots.length)] ?? "",
  }));

  async function pay() {
    setState("paying");
    setMsg("");
    const r = await unlockWithPi(planKey, `${name} premium plan`);
    if (r.ok) {
      setState("done");
      unlockPi();
    } else if (r.reason === "no_pi") {
      setState("no_pi");
    } else if (r.reason === "cancel") {
      setState("idle");
    } else {
      setMsg(r.message ?? "");
      setState("error");
    }
  }

  return (
    <Sheet open={open} onClose={onClose} title={t("pi.kick")} className="pisheet">
      <div className="pihero">
        <span className="bigpi">π</span>
        <div className="kick">{t("pi.kick")}</div>
        <div className="ti">{t("pi.title")}</div>
        <div className="ds">{t("pi.desc")}</div>
        <div className="price num">
          <b>{t("pi.price")}</b>
          <small>{t("pi.priceNote")}</small>
        </div>
      </div>

      <div className="planlist">
        {plans.map((p, i) => (
          <div className="planrow" key={i}>
            <span className="plannum">{i + 1}</span>
            <span className="plantx">
              <span className="ti">{p.title}</span>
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
          <div className="pi-status warn">
            {t("pi.failed")}
            {msg ? (
              <>
                <br />
                {t("pi.verifyFailed")}
              </>
            ) : null}
          </div>
        ) : null}

        <button
          className="btn primary block"
          onClick={pay}
          disabled={state === "paying" || piUnlocked}
          type="button"
        >
          <Icon name="wallet" size={15} />
          {state === "paying" ? t("pi.paying") : piUnlocked ? t("pi.unlocked") : t("pi.unlock")}
        </button>
        <div className="tiny center" style={{ marginTop: 8 }}>
          {t("pi.demoMode")}
        </div>
      </div>
    </Sheet>
  );
}

/* ------------------------------------------------------------------ LOGIN */
export function LoginSheet({ ctx, open, onClose }: { ctx: AppCtx; open: boolean; onClose: () => void }) {
  const { t, account, setAccount } = ctx;
  const [nick, setNick] = useState("");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const hasPi = usePiReady();

  async function loginWithPi() {
    setBusy(true);
    setFailed(false);
    const r = await authenticatePi();
    setBusy(false);
    if (r.ok) {
      setAccount({ uid: r.user.uid, username: r.user.username });
      onClose();
    } else if (r.reason !== "no_pi" && r.reason !== "cancel") {
      setFailed(true);
    }
  }

  function startPreview() {
    const name = nick.trim().replace(/^@/, "");
    if (!name) return;
    setAccount({ uid: `demo:${name.toLowerCase()}`, username: name, demo: true });
    setNick("");
    onClose();
  }

  return (
    <Sheet open={open} onClose={onClose} title={t("pi.loginTitle")} className="loginsheet">
      <div className="pihero loginhero">
        <span className="bigpi">π</span>
        {account ? (
          <>
            <div className="ti">@{account.username}</div>
            <div className="ds">{account.demo ? t("pi.previewTag") : t("my.piLinked")}</div>
          </>
        ) : (
          <div className="ds">{t("pi.loginDesc")}</div>
        )}
      </div>

      {account ? (
        <div className="stickyfoot">
          <div className="pi-status ok">
            <Icon name="check" size={12} /> {account.demo ? t("pi.previewTag") : t("pi.loggedIn")}
          </div>
          <button
            className="btn block ghost"
            type="button"
            onClick={() => {
              setAccount(null);
              onClose();
            }}
          >
            {t("pi.logout")}
          </button>
        </div>
      ) : (
        <div className="stickyfoot">
          {hasPi ? (
            <button className="btn primary block" type="button" onClick={loginWithPi} disabled={busy}>
              <Icon name="user" size={15} />
              {busy ? t("pi.loggingIn") : t("pi.login")}
            </button>
          ) : (
            <>
              {inPiBrowser() ? <div className="pi-status warn">{t("pi.needPi")}</div> : (
                <div className="pi-status warn">{t("pi.previewOnly")}</div>
              )}
              <p className="loginnote">{t("pi.loginDemo")}</p>
              <label className="nickfield">
                <span>{t("pi.nick")}</span>
                <input
                  value={nick}
                  onChange={(e) => setNick(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") startPreview();
                  }}
                  placeholder="uyeol"
                  maxLength={16}
                  autoComplete="off"
                  aria-label={t("pi.nick")}
                />
              </label>
              <button className="btn primary block" type="button" onClick={startPreview} disabled={!nick.trim()}>
                {t("pi.previewStart")}
              </button>
            </>
          )}
          {failed ? <div className="pi-status warn">{t("pi.loginError")}</div> : null}
        </div>
      )}
    </Sheet>
  );
}

/* ----------------------------------------------------------------- STATUS */
export function StatusSheet({ ctx, open, onClose }: { ctx: AppCtx; open: boolean; onClose: () => void }) {
  const { t, piKrw, piLive, piRateText, money } = ctx;
  return (
    <Sheet open={open} onClose={onClose} title={t("price.live")} className="statsheet">
      <div className="statbadge">
        <span className="picoin big">π</span>
        <div>
          <div className="pival big">{t("price.onePi", { v: piRateText })}</div>
          <div className={`pisrc ${piLive ? "on" : ""}`}>
            <i className="plive" /> {piLive ? t("price.live") : t("price.ref")}
          </div>
        </div>
      </div>
      <div className="statrow">
        <span>1 π</span>
        <b>≈ {money(piKrw)}</b>
      </div>
      <div className="statrow">
        <span>{t("price.live")}</span>
        <b>{piLive ? "OKX · PI/USDT" : t("price.ref")}</b>
      </div>
      <p className="section-note">{t("footer.note")}</p>
      <a className="btn block ghost" href="/credits">
        {t("my.credits")}
      </a>
      <p className="tiny center" style={{ marginTop: 10 }}>
        {t("app.name")} · {t("app.tag")}
      </p>
    </Sheet>
  );
}
