"use client";

import { useEffect, useState } from "react";
import Icon from "./Icons";
import { CheckRow, Flag, Ring, SectionHead } from "./ui";
import { DESTINATIONS, getDest } from "@/lib/data/destinations";
import { DOMESTIC_PICKS, OVERSEAS_PICKS } from "@/lib/data/picks";
import { fmtDuration, fmtMoney, fmtNum, minutesToHHMM, pickBi } from "@/lib/format";
import {
  foodLinks,
  googleDrive,
  googleTransit,
  kakaoNav,
  kakaoT,
  naverDrive,
  otaLinks,
  tmapRoute,
  uber,
} from "@/lib/links";
import type { TFn } from "@/lib/i18n";
import type { Destination, PrepItemKey } from "@/lib/types";
import type { AppCtx, SheetName, TabName } from "./context";

/* ------------------------------------------------------------------ HOME */
export function HomeTab({ ctx }: { ctx: AppCtx }) {
  const { t, lang, dest, origin, geoNote, openSheet, setDestId, checks } = ctx;
  const done = dest.prep.filter((i) => checks[`${dest.country}:${i}`]).length;
  const pickName = (d: Destination) => d.name[lang] || d.name.en;
  const chips = ["gangneung", "busan", "jeju", "tokyo"];

  return (
    <>
      <div className="searchcard">
        <div className="searchrows">
          <button className="searchrow" onClick={() => openSheet("origin")} type="button">
            <span className="dotm a" />
            <span className="sfield">
              <span className="slabel">{t("home.from")}</span>
              <span className="sval">{pickBi(lang, origin.label)}</span>
            </span>
          </button>
          <div className="sdiv" />
          <button className="searchrow" onClick={() => openSheet("dest")} type="button">
            <span className="dotm b" />
            <span className="sfield">
              <span className="slabel">{t("home.to")}</span>
              <span className="sval">{pickName(dest)}</span>
            </span>
          </button>
        </div>
        <button className="swapbtn" onClick={() => openSheet("origin")} aria-label={t("home.pickOrigin")} type="button">
          <Icon name="swap" size={16} />
        </button>
      </div>

      <div className="below-search">
        <span className="locnote">
          <Icon name="pin" size={11} />
          {geoNote || t("home.geoOk")}
        </span>
        <button className="more" onClick={() => openSheet("dest")} type="button">
          {t("home.seeAll")} <Icon name="chev" size={9} />
        </button>
      </div>

      <div className="chips" style={{ marginTop: 8 }}>
        <button className="chip" onClick={() => openSheet("origin")} type="button">
          <Icon name="pin" size={11} />
          {t("home.nearby")}
        </button>
        {chips.map((id) => (
          <button
            key={id}
            className={`chip ${dest.id === id ? "on" : ""}`}
            onClick={() => setDestId(id)}
            type="button"
          >
            {getDest(id).name[lang] || getDest(id).name.en}
          </button>
        ))}
      </div>

      <SectionHead title={t("home.domestic")} action={t("home.seeAll")} onAction={() => openSheet("dest")} />

      <div className="dcards">
        {DOMESTIC_PICKS.map((d) => (
          <button
            key={d.id}
            className="dcard"
            onClick={() => {
              setDestId(d.id);
              openSheet("destinfo");
            }}
            type="button"
          >
            <img src={d.image} alt={pickName(d)} loading="lazy" />
            <span className="shade" />
            <span className="geo">
              <Icon name="clock" size={9} />
              {t(`home.${d.trip}` as const)}
            </span>
            <span className="tx">
              <span className="nm">{pickName(d)}</span>
              <span className="mt">
                <b>{fmtDuration(d.transitMin, { hour: t("common.hour"), min: t("common.min") })}</b> ·{" "}
                {fmtMoney(lang, d.transitFare, "KRW")}~
              </span>
            </span>
          </button>
        ))}
      </div>

      <SectionHead title={t("home.overseas")} action={t("home.flightRoute")} onAction={() => openSheet("dest")} />

      <button
        className="ocard"
        onClick={() => {
          setDestId("tokyo");
          openSheet("destinfo");
        }}
        type="button"
      >
        <img src={getDest("tokyo").image} alt={pickName(getDest("tokyo"))} loading="lazy" />
        <span className="shade" />
        <span className="badge">{t("home.noVisa")}</span>
        <span className="bd">
          <span className="k">
            {t("country.jp")} · {pickName(getDest("tokyo"))}
          </span>
          <span className="nm">{fmtDuration(getDest("tokyo").flightMin ?? 0, { hour: t("common.hour"), min: t("common.min") })}</span>
          <span className="mt">
            <Icon name="plane" size={10} />
            <span className="txt">{t("home.flightRoute")}</span>
            <span className="price num">{fmtMoney(lang, getDest("tokyo").transitFare, "KRW")}~</span>
          </span>
        </span>
      </button>

      <div className="overseas-grid" style={{ marginTop: 9 }}>
        {OVERSEAS_PICKS.map((d) => (
          <button
            key={d.id}
            className="ovcard"
            onClick={() => {
              setDestId(d.id);
              openSheet("destinfo");
            }}
            type="button"
          >
            <img src={d.image} alt={pickName(d)} loading="lazy" />
            <span className="shade" />
            <span className="flag"><Flag code={d.country} /></span>
            <span className="bd">
              <span className="nm">{pickName(d)}</span>
              <span className="mt">
                {fmtDuration(d.flightMin ?? 0, { hour: t("common.hour"), min: t("common.min") })} ·{" "}
                {fmtMoney(lang, d.transitFare, "KRW")}~
              </span>
            </span>
          </button>
        ))}
      </div>

      <button className="piband" onClick={() => openSheet("pi")} type="button">
        <span className="pi-mark">π</span>
        <span className="kick">
          <Icon name="spark" size={11} /> {t("pi.kick")}
        </span>
        <span className="ti">{t("pi.title")}</span>
        <span className="ds">{t("pi.desc")}</span>
        <span className="foot">
          <span className="price num">
            {t("pi.price")} <small>{t("pi.priceNote")}</small>
          </span>
          <span className="go">
            {t("pi.unlock")} <Icon name="chev" size={9} />
          </span>
        </span>
      </button>

      <button className="prepcard card" onClick={() => openSheet("prep")} type="button">
        <Ring done={done} total={dest.prep.length} />
        <span style={{ minWidth: 0, textAlign: "left" }}>
          <span className="ti">
            {t("prep.title")} · {t(`country.${dest.country}`)}
          </span>
          <span className="ds">{t("prep.progress", { done, total: dest.prep.length })}</span>
        </span>
        <Icon name="chev" size={14} className="chev" />
      </button>

      <p className="datanote">
        {t("footer.note")}{" "}
        <a href="/credits" style={{ textDecoration: "underline" }}>
          Credits
        </a>
      </p>
    </>
  );
}

/* ---------------------------------------------------------------- TRANSIT */
export function TransitTab({ ctx }: { ctx: AppCtx }) {
  const { t, lang, dest, origin, openSheet } = ctx;
  const [filter, setFilter] = useState<"all" | "bus" | "subway" | "mixed">("all");
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => setNow(new Date()), []);

  const filterDests = { all: "전체", bus: "버스", subway: "지하철", mixed: "버스+지하철" } as const;
  void filterDests;

  const routes = dest.routes.filter((r) => {
    if (filter === "all") return true;
    if (filter === "bus") return r.kind === "bus";
    if (filter === "subway") return r.kind === "subway" || r.kind === "train";
    return r.kind === "mixed";
  });
  const best = [...dest.routes].sort((a, b) => a.totalMin - b.totalMin)[0];

  const filters: { id: typeof filter; label: string }[] = [
    { id: "all", label: t("transit.filter.all") },
    { id: "bus", label: t("transit.filter.bus") },
    { id: "subway", label: t("transit.filter.subway") },
    { id: "mixed", label: t("transit.filter.mixed") },
  ];

  return (
    <>
      <div className="pagehead">
        <div className="ti">
          <Icon name="bus" size={19} />
          {t("transit.title")}
        </div>
        <div className="sub">
          <Icon name="pin" size={10} />
          {dest.name[lang] || dest.name.en} · {dest.tagline[lang] || dest.tagline.en}
        </div>
      </div>

      <div className="routeinfo card">
        <div className="row">
          <span className="dotm a" />
          <span className="from">{pickBi(lang, origin.label)}</span>
          <Icon name="chev" size={12} className="arrow" />
          <span className="dotm b" style={{ marginLeft: 2 }} />
          <span className="to">{dest.name[lang] || dest.name.en}</span>
          <button className="more" onClick={() => openSheet("dest")} type="button">
            {t("dest.change")}
          </button>
        </div>
        <div className="metrics">
          <div className="metric">
            <div className="k">{t("dest.min")}</div>
            <div className="v num">
              {fmtDuration(best.totalMin, { hour: t("common.hour"), min: t("common.min") })}
            </div>
          </div>
          <div className="metric">
            <div className="k">{t("transit.fare")}</div>
            <div className="v num">{fmtMoney(lang, best.fare, "KRW")}</div>
          </div>
          <div className="metric">
            <div className="k">{t("transit.route")}</div>
            <div className="v num">{t("transit.routeCount", { n: dest.routes.length })}</div>
          </div>
        </div>
      </div>

      <div className="filterbar">
        {filters.map((f) => (
          <button
            key={f.id}
            className={`chip ${filter === f.id ? "on" : ""}`}
            onClick={() => setFilter(f.id)}
            type="button"
          >
            {f.label}
          </button>
        ))}
      </div>

      {routes.length === 0 ? (
        <p className="section-note" style={{ marginTop: 18 }}>
          {t("transit.empty")}
        </p>
      ) : null}

      {routes.map((r) => (
        <div className="routecard card" key={r.id}>
          <div className="top">
            {r.badges.map((b) => (
              <span className="typebadge" key={b}>
                {t(`transit.${b}` as const)}
              </span>
            ))}
            {r.badges.length === 0 ? (
              <span className="typebadge">{t(`transit.leg.${r.legs[0].mode === "walk" ? r.legs[1]?.mode ?? "bus" : r.legs[0].mode}` as const)}</span>
            ) : null}
            <span className="done">
              {r.transfers === 0 ? t("transit.direct") : t("transit.transfers", { n: r.transfers })}
            </span>
            <span className="dur num">
              {fmtDuration(r.totalMin, { hour: t("common.hour"), min: t("common.min") })}
            </span>
          </div>

          <div className="timeline">
            {r.legs.map((leg, i) => (
              <div className="leg" key={`${r.id}-${i}`}>
                <div className="legline">
                  <span
                    className="legdot"
                    style={{
                      borderColor: leg.color ?? "#1F62F5",
                      borderWidth: i === 0 || i === r.legs.length - 1 ? 3 : 2.5,
                    }}
                  />
                  {i < r.legs.length - 1 ? (
                    <span className="legbar" style={{ background: leg.color ?? "#9db9f8" }} />
                  ) : null}
                </div>
                <div className="legbody">
                  <div className="l1">
                    <span className="linebadge" style={{ background: leg.color ?? "#1F62F5" }}>
                      {leg.line ? pickBi(lang, leg.line) : t(`transit.leg.${leg.mode}` as const)}
                    </span>
                    <span className="nm">
                      {pickBi(lang, leg.from)} → {pickBi(lang, leg.to)}
                    </span>
                  </div>
                  <div className="tm">
                    {t(`transit.leg.${leg.mode}` as const)} · {leg.min}
                    {t("common.min")}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="foot">
            <span className="fare num">
              <small>{t("transit.fare")}</small>
              {fmtMoney(lang, r.fare, "KRW")}
            </span>
            <span className="done num">{now ? t("transit.arriveAt", { time: minutesToHHMM(now, r.totalMin) }) : ""}</span>
            <a
              className="gobtn"
              href={googleTransit(dest, origin)}
              target="_blank"
              rel="noreferrer"
              style={{ textDecoration: "none" }}
            >
              <Icon name="map" size={10} />
              {t("common.open")}
            </a>
          </div>
        </div>
      ))}

      <a className="googlebtn" href={googleTransit(dest, origin)} target="_blank" rel="noreferrer">
        <Icon name="map" size={16} />
        {t("transit.google")}
      </a>
      <p className="section-note">{t("transit.note")}</p>
    </>
  );
}

/* ------------------------------------------------------------------ DRIVE */
export function DriveTab({ ctx }: { ctx: AppCtx }) {
  const { t, lang, dest, origin } = ctx;
  const overseas = dest.kind === "overseas";
  const ap = dest.airport;
  const start = overseas && ap ? { lat: ap.lat, lng: ap.lng } : origin;
  const km = dest.driveKm;
  const cur = dest.currency;
  const fuel = Math.round((km / 13) * dest.fuelPerL);
  const toll = dest.toll;
  const taxi = Math.round(dest.taxiBase + km * dest.taxiPerKm);

  const navs = [
    {
      key: "kakao",
      name: "카카오내비",
      sub: overseas ? t("drive.domesticOnly") : t("common.open"),
      color: "#FEE500",
      fg: "#191919",
      letter: "K",
      href: kakaoNav(dest),
      disabled: overseas,
    },
    {
      key: "naver",
      name: "네이버지도",
      sub: t("common.open"),
      color: "#03C75A",
      fg: "#fff",
      letter: "N",
      href: naverDrive(dest, start),
      disabled: false,
    },
    {
      key: "tmap",
      name: "TMAP",
      sub: overseas ? t("drive.domesticOnly") : t("common.open"),
      color: "#2A4EC7",
      fg: "#fff",
      letter: "T",
      href: tmapRoute(dest),
      disabled: overseas,
    },
    {
      key: "kakaot",
      name: "카카오 T",
      sub: overseas ? t("drive.domesticOnly") : t("common.open"),
      color: "#FFD400",
      fg: "#191919",
      letter: "T",
      href: kakaoT(dest),
      disabled: overseas,
    },
    {
      key: "uber",
      name: "Uber",
      sub: t("common.open"),
      color: "#111111",
      fg: "#fff",
      letter: "U",
      href: uber(dest, start),
      disabled: false,
    },
    {
      key: "google",
      name: "Google Maps",
      sub: t("common.open"),
      color: "#4285F4",
      fg: "#fff",
      letter: "G",
      href: googleDrive(dest, start),
      disabled: false,
    },
  ];

  if (km === 0) {
    return (
      <>
        <div className="pagehead">
          <div className="ti">
            <Icon name="car" size={19} />
            {t("drive.title")}
          </div>
          <div className="sub">
            <Icon name="pin" size={10} />
            {dest.name[lang] || dest.name.en}
          </div>
        </div>
        <div className="tipbox" style={{ marginTop: 16 }}>
          <Icon name="info" size={13} />
          <span>
            {t("drive.noCar")}
            <br />
            {t("drive.ferry")}
          </span>
        </div>
        <div className="navgrid" style={{ marginTop: 14 }}>
          {navs
            .filter((n) => ["naver", "uber", "google"].includes(n.key))
            .map((n) => (
              <a
                key={n.key}
                className="navtile"
                href={n.href}
                target="_blank"
                rel="noreferrer"
                style={{ textDecoration: "none" }}
              >
                <span className="navlogo" style={{ background: n.color, color: n.fg }}>
                  {n.letter}
                </span>
                <span className="nm">{n.name}</span>
                <span className="sub">{n.sub}</span>
              </a>
            ))}
        </div>
        <p className="section-note">{t("drive.navSub")}</p>
      </>
    );
  }

  return (
    <>
      <div className="pagehead">
        <div className="ti">
          <Icon name="car" size={19} />
          {t("drive.title")}
        </div>
        <div className="sub">
          <Icon name="pin" size={10} />
          {pickBi(lang, origin.label)} → {dest.name[lang] || dest.name.en}
          {overseas && ap ? ` · ${t("drive.airport")}` : ""}
        </div>
      </div>

      <div className="metricgrid">
        <div className="bigtile">
          <div className="k">
            <Icon name="map" size={11} /> {t("drive.distance")}
          </div>
          <div className="v num">
            {fmtNum(lang, km)}
            <small>{t("common.km")}</small>
          </div>
          <div className="s">{overseas && ap ? t("drive.airportLeg", { airport: pickBi(lang, ap.name) }) : t("drive.sub")}</div>
        </div>
        <div className="bigtile">
          <div className="k">
            <Icon name="clock" size={11} /> {t("drive.time")}
          </div>
          <div className="v num">
            {Math.floor(dest.driveMin / 60) > 0 ? (
              <>
                {Math.floor(dest.driveMin / 60)}
                <small>{t("common.hour")}</small> {dest.driveMin % 60}
                <small>{t("common.min")}</small>
              </>
            ) : (
              <>
                {dest.driveMin}
                <small>{t("common.min")}</small>
              </>
            )}
          </div>
          <div className="s">{t("common.estimate")}</div>
        </div>
      </div>

      <div className="costcard card">
        <div className="costrow">
          <span className="ic">
            <Icon name="fuel" size={15} />
          </span>
          <span style={{ minWidth: 0 }}>
            <span className="lb">{t("drive.fuel")}</span>
            <span className="sb">{t("drive.fuelNote", { price: fmtMoney(lang, dest.fuelPerL, cur) })}</span>
          </span>
          <span className="val num">{fmtMoney(lang, fuel, cur)}</span>
        </div>
        <div className="costrow">
          <span className="ic">
            <Icon name="toll" size={15} />
          </span>
          <span style={{ minWidth: 0 }}>
            <span className="lb">{t("drive.toll")}</span>
            <span className="sb">{toll > 0 ? t("drive.tollNote") : t("drive.noToll")}</span>
          </span>
          <span className="val num">{fmtMoney(lang, toll, cur)}</span>
        </div>
        <div className="costrow">
          <span className="ic">
            <Icon name="taxi" size={15} />
          </span>
          <span style={{ minWidth: 0 }}>
            <span className="lb">{t("drive.taxi")}</span>
            <span className="sb">{t("drive.taxiFareNote", { base: fmtMoney(lang, dest.taxiBase, cur), perKm: fmtMoney(lang, dest.taxiPerKm, cur) })}</span>
          </span>
          <span className="val num">{fmtMoney(lang, taxi, cur)}</span>
        </div>
        <div className="costrow">
          <span className="ic">
            <Icon name="wallet" size={15} />
          </span>
          <span style={{ minWidth: 0 }}>
            <span className="lb">{t("drive.total")}</span>
            <span className="sb">{`${t("drive.fuel")} + ${t("drive.toll")}`}</span>
          </span>
          <span className="val total num">{fmtMoney(lang, fuel + toll, cur)}</span>
        </div>
      </div>

      <SectionHead title={t("drive.nav")} icon="map" />
      <div className="navgrid">
        {navs.map((n) =>
          n.disabled ? (
            <div key={n.key} className="navtile disabled" aria-disabled="true">
              <span className="navlogo" style={{ background: n.color, color: n.fg }}>
                {n.letter}
              </span>
              <span className="nm">{n.name}</span>
              <span className="sub">{n.sub}</span>
            </div>
          ) : (
            <a
              key={n.key}
              className="navtile"
              href={n.href}
              target="_blank"
              rel="noreferrer"
              style={{ textDecoration: "none" }}
            >
              <span className="navlogo" style={{ background: n.color, color: n.fg }}>
                {n.letter}
              </span>
              <span className="nm">{n.name}</span>
              <span className="sub">{n.sub}</span>
            </a>
          )
        )}
      </div>
      <div className="tipbox">
        <Icon name="info" size={13} />
        <span>
          {overseas ? t("drive.rentalNote") : t("drive.navSub")}
          <br />
          {t("drive.taxiNote")}
        </span>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------- STAY */
export function StayTab({ ctx }: { ctx: AppCtx }) {
  const { t, lang, dest, setDestId } = ctx;
  const name = (d: Destination) => d.name[lang] || d.name.en;

  return (
    <>
      <div className="pagehead">
        <div className="ti">
          <Icon name="bed" size={19} />
          {t("stay.title")}
        </div>
        <div className="sub">
          <Icon name="pin" size={10} />
          {name(dest)} · {t("stay.sub")}
        </div>
      </div>

      <div className="deststrip">
        {DESTINATIONS.map((d) => (
          <button
            key={d.id}
            className={`destchip ${d.id === dest.id ? "on" : ""}`}
            onClick={() => setDestId(d.id)}
            type="button"
          >
            <Flag code={d.country} />
            {name(d)}
          </button>
        ))}
      </div>

      <SectionHead title={`${t("stay.stays")} · ${name(dest)}`} icon="bed" />
      {dest.stays.map((s) => {
        const links = otaLinks(dest, s);
        const off = s.was ? Math.round((1 - s.price / s.was) * 100) : 0;
        return (
          <div className="staycard card" key={s.id}>
            <div className="staytop">
              <img className="stayimg" src={s.image} alt={pickBi(lang, s.name)} loading="lazy" />
              <div className="stayinfo">
                <div className="stayname">{pickBi(lang, s.name)}</div>
                <div className="staysub">
                  {t(`area.${s.area}` as const)} · {s.stars}★
                </div>
                <div className="staymeta">
                  <span className="star">
                    <Icon name="star" size={9} /> {s.rating.toFixed(1)}
                  </span>
                  <span>
                    {t("common.reviews")} {fmtNum(lang, s.reviews)}
                  </span>
                  <span>·</span>
                  <span>{t("common.taxIncluded")}</span>
                </div>
                <div className="tagrow" style={{ marginTop: 4 }}>
                  {s.tags.slice(0, 3).map((tag) => (
                    <span className="tg" key={tag}>
                      {t(`tag.${tag}` as const)}
                    </span>
                  ))}
                </div>
                <div className="stayprice">
                  <span className="now num">
                    {fmtMoney(lang, s.price, dest.currency)}
                    <small>/{t("common.perNight")}</small>
                  </span>
                  {s.was ? (
                    <>
                      <span className="was num">{fmtMoney(lang, s.was, dest.currency)}</span>
                      <span className="off">-{off}%</span>
                    </>
                  ) : null}
                </div>
              </div>
            </div>
            <div className="otas">
              <a className="ota best" href={links.yanolja} target="_blank" rel="noreferrer" style={{ textDecoration: "none" }}>
                {t("stay.ota.yanolja")}
              </a>
              <a className="ota" href={links.yeogi} target="_blank" rel="noreferrer" style={{ textDecoration: "none" }}>
                {t("stay.ota.yeogi")}
              </a>
              <a className="ota" href={links.agoda} target="_blank" rel="noreferrer" style={{ textDecoration: "none" }}>
                {t("stay.ota.agoda")}
              </a>
              <a className="ota" href={links.booking} target="_blank" rel="noreferrer" style={{ textDecoration: "none" }}>
                {t("stay.ota.booking")}
              </a>
            </div>
          </div>
        );
      })}
      <p className="section-note">{t("stay.note")}</p>

      <SectionHead title={t("stay.foods")} icon="food" action={`${dest.foods.length}`} plain />
      {dest.foods.map((f) => {
        const links = foodLinks(dest, f);
        return (
          <div className="foodcard card" key={f.id}>
            <img className="foodimg" src={f.image} alt={pickBi(lang, f.name)} loading="lazy" />
            <div className="foodinfo">
              <div className="foodname">
                <span className="nm">{pickBi(lang, f.name)}</span>
                <span className="star">
                  <Icon name="star" size={8} /> {f.rating.toFixed(1)}
                </span>
              </div>
              <div className="foodmeta">
                {t(`cat.${f.cat}` as const)} · {t(`area.${f.area}` as const)} · {t("food.walk", { n: f.walkMin })} ·{" "}
                {t("food.reviews", { n: fmtNum(lang, f.reviews) })}
              </div>
              <div className="foodmenu">
                {t("food.menu")} <b>{pickBi(lang, f.menu)}</b> · {fmtMoney(lang, f.menuPrice, dest.currency)}
              </div>
              <div className="foodcost">
                <Icon name="users" size={9} />
                {t("food.perPerson")}{" "}
                <b className="num" style={{ color: "var(--ink)" }}>
                  {fmtMoney(lang, f.perMin, dest.currency)}–{fmtMoney(lang, f.perMax, dest.currency)}
                </b>
                {f.waitMin ? ` · ${t("food.wait", { n: f.waitMin })}` : ""}
              </div>
              <div className="foodbtns">
                <a className="fbtn" href={links.naver} target="_blank" rel="noreferrer" style={{ textDecoration: "none" }}>
                  <Icon name="map" size={9} />
                  {t("food.map")}
                </a>
                <a className="fbtn solid" href={links.catchtable} target="_blank" rel="noreferrer" style={{ textDecoration: "none" }}>
                  <Icon name="check" size={9} />
                  {t("food.reserve")}
                </a>
              </div>
            </div>
          </div>
        );
      })}
      <p className="section-note">{t("food.note")}</p>
      <p className="datanote">
        {t("footer.note")}{" "}
        <a href="/credits" style={{ textDecoration: "underline" }}>
          Credits
        </a>
      </p>
    </>
  );
}

/* ------------------------------------------------------------- shared bits */
export function tabLabel(t: TFn, tab: TabName): string {
  return t(
    tab === "home"
      ? "tab.recommend"
      : tab === "transit"
        ? "tab.transit"
        : tab === "drive"
          ? "tab.drive"
          : "tab.stay"
  );
}

export function prepKey(country: string, item: PrepItemKey): string {
  return `${country}:${item}`;
}

