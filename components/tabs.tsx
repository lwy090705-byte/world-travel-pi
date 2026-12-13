"use client";

import { useEffect, useMemo, useState } from "react";
import Icon from "./Icons";
import SearchCard from "./search";
import { CheckRow, Flag, Ring } from "./ui";
import { DESTINATIONS, exactDest as exactDestOf, getDest, matchDests, PREP_BY_COUNTRY } from "@/lib/data/destinations";
import { FESTIVALS, festivalsFor } from "@/lib/data/festivals";
import { prepWhyKey } from "@/lib/data/prep";
import { buildBudget, buildItinerary, rideAppName, transitPass } from "@/lib/itinerary";
import { fallbackPhoto, fareEstimateKrw, flightEstimateMin, driveEstimateMin, domesticFareKrw, haversineKm, isDomesticPlace, needsFlight, prepForCc, rideApps, type Place, type RideApp } from "@/lib/place";
import {
  fmtDuration,
  fmtMoney,
  fmtNum,
  fmtPi,
  minutesToHHMM,
  monthName,
  pickBi,
  pickL,
} from "@/lib/format";
import {
  DIDI_LINK,
  directKm,
  departureAirport,
  foodLinks,
  googleDirPlace,
  googleFlights,
  googleFlightsToCity,
  googlePlaceView,
  grabHome,
  grabTransport,
  isGrabCountry,
  kakaoTPlace,
  kakaoNavPlace,
  kakaoSearchPlace,
  naverDrivePlace,
  naverSearchPlace,
  tmapRoutePlace,
  uberPlace,
  googleDirText,
  googleDrive,
  googleSearchText,
  googleTransit,
  kakaoNav,
  kakaoT,
  naverDrive,
  otaLinks,
  otaSearchText,
  tmapRoute,
  uber,
  uberText,
} from "@/lib/links";
import { LANG_META } from "@/lib/i18n";
import type { Continent, Destination, PrepItemKey } from "@/lib/types";
import type { AppCtx, RouteMode } from "./context";

/* --------------------------------------------------------------- popular */
const POPULAR = [
  "jeju","gangneung","busan","gyeongju",
  "tokyo","osaka","bangkok","danang","bali","taipei","singapore","shanghai",
  "paris","london","rome","barcelona",
  "newyork","la","honolulu","vancouver",
  "sydney","goldcoast","melbourne","queenstown",
  "dubai","abudhabi","cairo","capetown",
  "rio","saopaulo","buenosaires","cusco",
];

const CHIPS: (Continent | "all")[] = ["all", "kr", "asia", "europe", "na", "sa", "oceania", "mea"];

function chipLabel(t: AppCtx["t"], c: Continent | "all") {
  return c === "all" ? t("chip.all") : t(`chip.${c}` as const);
}

/* ------------------------------------------------------------------- HOME */
export function HomeTab({ ctx }: { ctx: AppCtx }) {
  const { t, lang, dest, origin, originName, openSheet, setDestId, openRoute, openCustomRoute, destDraft, piKrw, money } = ctx;
  const [chip, setChip] = useState<Continent | "all">("all");
  const [expanded, setExpanded] = useState(false);
  const [month, setMonth] = useState(12);
  const [metaMode, setMetaMode] = useState<RouteMode>("transit");

  useEffect(() => {
    setMonth(new Date().getMonth() + 1);
  }, []);

  const units = { hour: t("common.hour"), min: t("common.min") };
  const name = dest.name[lang] || dest.name.en;
  const fuel = Math.round((dest.driveKm / 13) * dest.fuelPerL);
  const taxi = Math.round(dest.taxiBase + dest.driveKm * dest.taxiPerKm);

  const modeLabel =
    metaMode === "transit" ? t("meta.mode.transit") : metaMode === "drive" ? t("meta.mode.drive") : t("meta.mode.taxi");
  const metaDur =
    metaMode === "transit" ? fmtDuration(dest.transitMin, units) : fmtDuration(dest.driveMin, units);
  const metaFare =
    metaMode === "transit"
      ? `${money(dest.transitFare)}~`
      : metaMode === "drive"
        ? fmtMoney(lang, fuel + dest.toll, dest.currency)
        : `${fmtMoney(lang, taxi, dest.currency)}~`;

  const popular = POPULAR.map((id) => getDest(id));
  const list = chip === "all" ? popular : popular.filter((d) => d.continent === chip);
  const shown = expanded ? list : list.slice(0, 4);
  const fests = festivalsFor(month);
  void piKrw;

  return (
    <div className="homeBody">
      <SearchCard ctx={ctx} />

      <button
        className="cta"
        type="button"
        onClick={() => {
          /* 도착 칸에 쳐 둔 검색어가 있으면 그 검색어로 바로 연다 */
          const q = (destDraft ?? "").trim();
          const hit = q ? exactDestOf(q) ?? matchDests(q)[0] : undefined;
          if (hit) openRoute(hit.id, metaMode);
          else if (q && q !== name) openCustomRoute(q);
          else openRoute(dest.id, metaMode);
        }}
      >
        <span className="ctaico">
          <Icon name="plane" size={17} />
        </span>
        <span className="ctalbl">{t("cta.route")}</span>
        <span className="ctachev">
          <Icon name="chev" size={10} />
        </span>
      </button>

      <div className="meta">
        <span className="mleft">
          <i className="live" />
          <b>{t("price.live")}</b>
          <span className="mroute">
            {originName} → {name}
          </span>
        </span>
        <span className="mright">
          <button
            className="mode"
            type="button"
            onClick={() =>
              setMetaMode((m) => (m === "transit" ? "drive" : m === "drive" ? "taxi" : "transit"))
            }
          >
            {modeLabel}
            <i />
          </button>
          <span className="mdot">·</span>
          <span>{metaDur}</span>
          <span className="mdot">·</span>
          <b>{metaFare}</b>
        </span>
      </div>

      <div className="chips" role="tablist" aria-label={t("explore.title")}>
        {CHIPS.map((c) => (
          <button
            key={c}
            className={`chip ${chip === c ? "on" : ""}`}
            type="button"
            role="tab"
            aria-selected={chip === c}
            onClick={() => {
              setChip(c);
              setExpanded(false);
            }}
          >
            {c === "all" ? <Icon name="globe" size={11} /> : null}
            {chipLabel(t, c)}
          </button>
        ))}
      </div>

      <div className="sechead">
        <span className="shico">
          <Icon name="plane" size={12} />
        </span>
        <b className="shtitle">{t("home.popular")}</b>
        <button className="shmore" type="button" onClick={() => setExpanded((v) => !v)}>
          {expanded ? t("home.collapse") : t("common.more")} <Icon name="chev" size={8} />
        </button>
      </div>

      {shown.length === 0 ? (
        <p className="emptyline">{t("home.emptyContinent")}</p>
      ) : (
        <div className="grid">
          {shown.map((d) => (
            <DestCard
              key={d.id}
              d={d}
              ctx={ctx}
              month={month}
              onOpen={() => {
                setDestId(d.id);
                openRoute(d.id);
              }}
            />
          ))}
        </div>
      )}

      <p className="premnote">
        <Icon name="info" size={11} /> {t("home.premiumNote")}
      </p>

      <div className="ehead">
        <span className="eico">
          <Icon name="cal" size={12} />
        </span>
        <b>{t("home.events")}</b>
        <span className="emonth">
          <select
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
            aria-label={t("home.events")}
          >
            {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
              <option key={m} value={m}>
                {monthName(lang, m)}
              </option>
            ))}
          </select>
          <Icon name="down" size={8} />
        </span>
      </div>

      {fests.length === 0 ? (
        <p className="emptyline">{t("home.emptyContinent")}</p>
      ) : (
        <div className="estrip">
          {fests.map((f) => {
            const span =
              f.months.length > 1
                ? `${monthName(lang, f.months[0])} – ${monthName(lang, f.months[f.months.length - 1])}`
                : monthName(lang, f.months[0]);
            return (
              <button
                key={f.id}
                className="ev"
                type="button"
                onClick={() => {
                  setDestId(f.destId);
                  openRoute(f.destId);
                }}
              >
                <img className="evimg" src={f.image} alt="" loading="lazy" />
                <span className="evtx">
                  <span className="evc">{t(`country.${f.country}` as const)}</span>
                  <b>{f.title[lang] || f.title.en}</b>
                  <span className="evd">{span}</span>
                </span>
              </button>
            );
          })}
        </div>
      )}

      <button className="prepcard" type="button" onClick={() => openSheet("prep")}>
        <Ring done={dest.prep.filter((i) => ctx.checks[`${dest.country}:${i}`]).length} total={dest.prep.length} />
        <span className="preptx">
          <span className="ti">
            {t("prep.title")} · {t(`country.${dest.country}`)}
          </span>
          <span className="ds">
            {t("prep.progress", {
              done: dest.prep.filter((i) => ctx.checks[`${dest.country}:${i}`]).length,
              total: dest.prep.length,
            })}
          </span>
        </span>
        <Icon name="chev" size={13} className="chev" />
      </button>

      <p className="datanote">
        {t("footer.note")}{" "}
        <a href="/credits">Credits</a>
      </p>
    </div>
  );
}

/* -------------------------------------------------------------- destination card */
function DestCard({
  d,
  ctx,
  month,
  onOpen,
}: {
  d: Destination;
  ctx: AppCtx;
  month: number;
  onOpen: () => void;
}) {
  const { t, lang, piKrw, money } = ctx;
  const name = d.name[lang] || d.name.en;
  const units = { hour: t("common.hour"), min: t("common.min") };
  const dur = fmtDuration(d.kind === "overseas" ? d.flightMin ?? d.transitMin : d.transitMin, units);
  const fest = FESTIVALS.find((f) => f.destId === d.id && f.months.includes(month));

  return (
    <button className="dcard" type="button" onClick={onOpen}>
      <img className="dp" src={d.image} alt={name} loading="lazy" />
      <span className="dshade" />
      <span className="dtop">
        <Flag code={d.country} />
        <b>{t(`country.${d.country}` as const)}</b>
      </span>
      {fest ? <span className="evchip">{t("home.festivalChip", { month: monthName(lang, month) })}</span> : null}
      <span className="dname">
        {name}
        <em>
          {dur}
          {d.kind === "overseas" ? ` ${t("dest.flight")}` : ""}
        </em>
      </span>
      <span className="dprice">
        {money(d.transitFare)}~<b>· ≈ {fmtPi(lang, d.transitFare, piKrw)}</b>
      </span>
      <span className="darrow">
        <Icon name="chev" size={10} />
      </span>
    </button>
  );
}

/* ----------------------------------------------------------------- EXPLORE */
export function ExploreTab({ ctx }: { ctx: AppCtx }) {
  const { t, lang, dest, setDestId, openRoute } = ctx;
  const [chip, setChip] = useState<Continent | "all">("all");
  const list = chip === "all" ? POPULAR.map((id) => getDest(id)) : DESTINATIONS.filter((d) => d.continent === chip);
  const name = (d: Destination) => d.name[lang] || d.name.en;

  return (
    <div className="page">
      <div className="pagehead">
        <div className="ti">
          <span className="pico">
            <Icon name="globe" size={15} />
          </span>
          {t("explore.title")}
        </div>
        <div className="sub">{t("explore.sub")}</div>
      </div>

      <div className="chips" role="tablist" aria-label={t("explore.title")}>
        {CHIPS.map((c) => (
          <button
            key={c}
            className={`chip ${chip === c ? "on" : ""}`}
            type="button"
            role="tab"
            aria-selected={chip === c}
            onClick={() => setChip(c)}
          >
            {c === "all" ? <Icon name="globe" size={11} /> : null}
            {chipLabel(t, c)}
          </button>
        ))}
      </div>

      <div className="sechead">
        <span className="shico">
          <Icon name="plane" size={12} />
        </span>
        <b className="shtitle">{chip === "all" ? t("explore.all") : chipLabel(t, chip)}</b>
        <span className="shcount">{t("explore.count", { n: list.length })}</span>
      </div>

      {list.length === 0 ? (
        <p className="emptyline">{t("home.emptyContinent")}</p>
      ) : (
        <div className="grid wide">
          {list.map((d) => (
            <DestCard
              key={d.id}
              d={d}
              ctx={ctx}
              month={0}
              onOpen={() => {
                setDestId(d.id);
                openRoute(d.id);
              }}
            />
          ))}
        </div>
      )}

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

      <div className="sechead">
        <span className="shico blue">
          <Icon name="bed" size={12} />
        </span>
        <b className="shtitle">
          {t("stay.stays")} · {name(dest)}
        </b>
        <span className="shcount">{`${dest.stays.length}`}</span>
      </div>

      <div className="staylist">
        {dest.stays.map((s) => {
          const links = otaLinks(dest, s);
          const off = s.was ? Math.round((1 - s.price / s.was) * 100) : 0;
          return (
            <div className="staycard" key={s.id}>
              <div className="staytop">
                <img className="stayimg" src={s.image} alt={pickBi(lang, s.name)} loading="lazy" />
                <div className="stayinfo">
                  <div className="stayname">{pickBi(lang, s.name)}</div>
                  <div className="staysub">
                    {t(`area.${s.area}` as const)} · {s.stars}★ · <Icon name="star" size={8} /> {s.rating.toFixed(1)}
                  </div>
                  <div className="staymeta">
                    {t("common.reviews")} {fmtNum(lang, s.reviews)} · {t("common.taxIncluded")}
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
                <a className="ota best" href={links.agoda} target="_blank" rel="noreferrer">
                  {t("stay.ota.agoda")}
                </a>
                <a className="ota" href={links.booking} target="_blank" rel="noreferrer">
                  {t("stay.ota.booking")}
                </a>
                <a className="ota" href={links.yanolja} target="_blank" rel="noreferrer">
                  {t("stay.ota.yanolja")}
                </a>
                <a className="ota" href={links.yeogi} target="_blank" rel="noreferrer">
                  {t("stay.ota.yeogi")}
                </a>
              </div>
            </div>
          );
        })}
      </div>
      <p className="section-note">{t("stay.note")}</p>

      <div className="sechead">
        <span className="shico gold">
          <Icon name="food" size={12} />
        </span>
        <b className="shtitle">{t("stay.foods")}</b>
        <span className="shcount">{`${dest.foods.length}`}</span>
      </div>

      <div className="foodlist">
        {dest.foods.map((f) => {
          const links = foodLinks(dest, f);
          return (
            <div className="foodcard" key={f.id}>
              <img className="foodimg" src={f.image} alt={pickBi(lang, f.name)} loading="lazy" />
              <div className="foodinfo">
                <div className="foodname">
                  <span className="nm">{pickBi(lang, f.name)}</span>
                  <span className="star">
                    <Icon name="star" size={8} /> {f.rating.toFixed(1)}
                  </span>
                </div>
                <div className="foodmeta">
                  {t(`cat.${f.cat}` as const)} · {t(`area.${f.area}` as const)} · {t("food.walk", { n: f.walkMin })}
                </div>
                <div className="foodmenu">
                  {t("food.menu")} <b>{pickBi(lang, f.menu)}</b> · {fmtMoney(lang, f.menuPrice, dest.currency)}
                </div>
                <div className="foodbtns">
                  <a className="fbtn" href={links.naver} target="_blank" rel="noreferrer">
                    <Icon name="map" size={9} />
                    {t("food.map")}
                  </a>
                  <a className="fbtn solid" href={links.catchtable} target="_blank" rel="noreferrer">
                    <Icon name="check" size={9} />
                    {t("food.reserve")}
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <p className="section-note">{t("food.note")}</p>
    </div>
  );
}

/* -------------------------------------------------------------------- PLAN */
export function PlanTab({ ctx }: { ctx: AppCtx }) {
  const { t, lang, dest, checks, toggleCheck, resetChecks, piUnlocked, openSheet, money, points, pointsCost, spendPoints } = ctx;
  const done = dest.prep.filter((i) => checks[`${dest.country}:${i}`]).length;
  const total = dest.prep.length;
  const pct = total ? (done / total) * 100 : 0;
  const name = dest.name[lang] || dest.name.en;
  const plan = buildItinerary(dest, t, lang);
  const budget = buildBudget(dest, t, fmtMoney, money, lang);
  const pass = transitPass(dest);

  return (
    <div className="page">
      <div className="pagehead">
        <div className="ti">
          <span className="pico">
            <Icon name="cal" size={15} />
          </span>
          {t("plan.title")}
        </div>
        <div className="sub">{t("plan.sub")}</div>
      </div>

      <div className="prephero">
        <div className="prepheroTop">
          <div>
            <div className="kick">
              <Icon name="shield" size={11} /> {t("prep.kick")}
            </div>
            <div className="ti">
              <Flag code={dest.country} /> {t(`country.${dest.country}`)} · {name}
            </div>
            <div className="ds">{t("prep.sub", { country: t(`country.${dest.country}`) })}</div>
          </div>
          <Ring done={done} total={total} size={52} />
        </div>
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

      <button className="piband" onClick={() => openSheet("pi")} type="button">
        <span className="pimark">π</span>
        <span className="kick">{t("pi.kick")}</span>
        <span className="ti">{t("pi.title")}</span>
        <span className="ds">{piUnlocked ? t("pi.restore") : t("pi.desc")}</span>
        <span className="pifoot">
          <span className="price num">{t("pi.price")}</span>
          <span className="go">
            {piUnlocked ? t("pi.unlocked") : t("pi.unlock")} <Icon name="chev" size={9} />
          </span>
        </span>
      </button>

      {!piUnlocked ? (
        <>
          <div className="pointsplit">
            <span>{t("plan.or")}</span>
          </div>
          <button
            className="pointsrow"
            type="button"
            disabled={points < pointsCost}
            onClick={() => spendPoints()}
          >
            <span className="picop">P</span>
            <span className="prtx">
              <b>{t("plan.pointsUnlock")}</b>
              <small>
                {points >= pointsCost ? `${points}P` : `${t("my.needPoints", { n: pointsCost - points })} · ${points}/${pointsCost}P`}
              </small>
            </span>
            <span className="prgo">
              {points >= pointsCost ? <Icon name="chev" size={10} /> : <Icon name="wallet" size={12} />}
            </span>
          </button>
        </>
      ) : null}

      <div className="sechead">
        <span className="shico gold">
          <Icon name="spark" size={12} />
        </span>
        <b className="shtitle">{t("pi.preview")}</b>
        <span className="shcount">{piUnlocked ? t("pi.unlocked") : t("pi.price")}</span>
      </div>

      <div className={`planlist ${piUnlocked ? "" : "locked"}`}>
        {plan.map((d, i) => (
          <div className="dayblock" key={i}>
            <div className="dayhead">
              <span className="plannum">{i + 1}</span>
              <span className="daytx">
                <b>{d.title}</b>
                <small>{d.desc}</small>
              </span>
              {piUnlocked ? <Icon name="check" size={12} className="okmark" /> : <Icon name="info" size={12} className="lockmark" />}
            </div>
            {piUnlocked ? (
              <div className="slots">
                {d.slots.map((slot, j) => (
                  <div className={`slot ${slot.kind}`} key={j}>
                    <span className="stime num">{slot.time}</span>
                    <span className="stitle">{slot.title}</span>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        ))}
      </div>

      {piUnlocked ? (
        <>
          <div className="sechead">
            <span className="shico gold">
              <Icon name="wallet" size={12} />
            </span>
            <b className="shtitle">{t("plan.budget")}</b>
            <span className="shcount">{budget.localTotal}</span>
          </div>
          <div className="costcard">
            {budget.rows.map((r) => (
              <div className="costrow" key={r.key}>
                <span className="ct">
                  <span className="lb">{r.label}</span>
                </span>
                <span className="val num">{r.value}</span>
              </div>
            ))}
          </div>

          <div className="sechead">
            <span className="shico blue">
              <Icon name="bus" size={12} />
            </span>
            <b className="shtitle">{t("plan.transitTips")}</b>
          </div>
          <div className="tipbox">
            <Icon name="info" size={13} />
            <span>
              {t("plan.tipPass", { pass })}
              <br />
              {t("plan.tipApp", { app: rideAppName(dest) })}
              <br />
              {t("plan.tipMarket")}
            </span>
          </div>
        </>
      ) : (
        <p className="section-note">{t("pi.lockedNote")}</p>
      )}

      <button className="btn primary block" type="button" onClick={() => openSheet("pi")}>
        <Icon name="wallet" size={14} />
        {piUnlocked ? t("pi.unlocked") : t("pi.unlock")}
      </button>
      <p className="datanote">{t("footer.note")}</p>
    </div>
  );
}

/* ---------------------------------------------------------------------- MY */
export function MyTab({ ctx }: { ctx: AppCtx }) {
  const {
    t, lang, origin, dest, piKrw, piLive, piRateText, openSheet, piUnlocked,
    account, setAccount, openLogin, points, attendance, checkedInToday, checkIn,
    pointsCost, spendPoints, savedPlans, checks, money,
  } = ctx;

  const total = dest.prep.length;
  const done = dest.prep.filter((i) => checks[`${dest.country}:${i}`]).length;
  const need = Math.max(0, pointsCost - points);
  const pct = Math.min(100, Math.round((points / pointsCost) * 100));

  return (
    <div className="page">
      <div className="pagehead">
        <div className="ti">
          <span className="pico">
            <Icon name="user" size={15} />
          </span>
          {t("my.title")}
        </div>
        <div className="sub">
          {t("app.name")} · {t("app.tag")}
        </div>
      </div>

      {/* 계정 카드 */}
      <div className={`acctcard ${account ? "on" : ""}`}>
        <span className={`acctav ${account ? "on" : ""}`}>{account ? "π" : <Icon name="user" size={17} />}</span>
        <span className="acctinfo">
          <b>{account ? `@${account.username}` : t("my.account")}</b>
          <small>{account ? (account.demo ? t("pi.previewTag") : t("my.piLinked")) : t("my.guest")}</small>
        </span>
        {account ? (
          <button className="mebtn" type="button" onClick={() => setAccount(null)}>
            {t("pi.logout")}
          </button>
        ) : (
          <button className="mebtn solid" type="button" onClick={openLogin}>
            {t("pi.login")}
          </button>
        )}
      </div>

      {/* 포인트 · 출석 체크 */}
      <div className="pointcard">
        <div className="pointhead">
          <span className="pl">
            <Icon name="spark" size={11} /> {t("my.points")}
          </span>
          <span className="pv num">
            {points}
            <small>P</small>
          </span>
        </div>
        <div className="pointbar">
          <i style={{ width: `${pct}%` }} />
        </div>
        <div className="pointsub">
          <span>{need > 0 ? t("my.needPoints", { n: need }) : t("my.usePoints")}</span>
          <span className="streak">
            {attendance.streak > 0 ? t("my.streak", { n: attendance.streak }) : t("my.streakNew")}
          </span>
        </div>
        <button className={`attendbtn ${checkedInToday ? "done" : ""}`} type="button" onClick={checkIn} disabled={checkedInToday}>
          <Icon name={checkedInToday ? "check" : "cal"} size={13} />
          {checkedInToday ? t("my.attendDone") : t("my.attend")}
        </button>
        <p className="pointnote">{t("my.pointsNote")}</p>
      </div>

      {/* 프리미엄 상태 */}
      <div className="statuscard">
        <div className="statushead">{t("my.premium")}</div>
        <div className="strow">
          <span>{t("my.pi")}</span>
          <b className={piUnlocked ? "on" : ""}>{piUnlocked ? t("my.unlocked") : t("my.freePlan")}</b>
        </div>
        <div className="strow">
          <span>{t("my.savedPlans")}</span>
          <b>{t("my.planUnit", { n: savedPlans })}</b>
        </div>
        <div className="strow">
          <span>{t("my.packTitle")}</span>
          <b>{t("my.packVal", { done, total })}</b>
        </div>
        {!piUnlocked ? (
          <div className="unlockrow">
            <button className="btn primary block" type="button" onClick={() => openSheet("pi")}>
              <Icon name="wallet" size={13} /> {t("pi.price")} · {t("pi.unlock")}
            </button>
            <button className="btn block" type="button" disabled={points < pointsCost} onClick={() => spendPoints()}>
              <Icon name="spark" size={13} /> {t("my.usePoints")} · {points}/{pointsCost}P
            </button>
          </div>
        ) : null}
      </div>

      <div className="sechead sm">
        <span className="shico blue">
          <Icon name="info" size={12} />
        </span>
        <b className="shtitle sm">{t("my.settings")}</b>
      </div>

      <div className="merow">
        <span className="meico">
          <Icon name="pin" size={14} />
        </span>
        <span className="metx">
          <b>{t("my.origin")}</b>
          <small>{ctx.originName}</small>
        </span>
        <button className="mebtn" type="button" onClick={() => openSheet("origin")}>
          {t("dest.change")}
        </button>
      </div>

      <div className="merow">
        <span className="meico">
          <Icon name="globe" size={14} />
        </span>
        <span className="metx">
          <b>{t("my.lang")}</b>
          <small>
            <span className="lcode">{LANG_META[lang].code}</span> {LANG_META[lang].name}
          </small>
        </span>
        <button className="mebtn" type="button" onClick={() => openSheet("lang")}>
          {t("dest.change")}
        </button>
      </div>

      <div className="merow">
        <span className="meico">
          <Icon name="wallet" size={14} />
        </span>
        <span className="metx">
          <b>1 π</b>
          <small>
            ≈ {money(piKrw)} · {piLive ? t("price.live") : t("price.ref")}
          </small>
        </span>
        <button className="mebtn" type="button" onClick={() => openSheet("status")}>
          {t("price.ref")}
        </button>
      </div>

      <a className="merow" href="/credits">
        <span className="meico">
          <Icon name="info" size={14} />
        </span>
        <span className="metx">
          <b>{t("my.credits")}</b>
          <small>Wikimedia Commons · Pretendard</small>
        </span>
        <Icon name="chev" size={11} className="mechev" />
      </a>

      <div className="aboutcard">
        <div className="ti">{t("my.about")}</div>
        <p>
          {t("app.name")} · {t("app.tag")} · 12 languages
        </p>
        <p className="tiny">{t("footer.note")}</p>
        <p className="tiny">{piRateText}</p>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- ROUTE VIEW */
export function RouteView({
  ctx,
  dest,
  mode,
  setMode,
  onBack,
  custom,
}: {
  ctx: AppCtx;
  dest: Destination;
  mode: RouteMode;
  setMode: (m: RouteMode) => void;
  onBack: () => void;
  custom: Place | null;
}) {
  const { t, lang, origin, originName, setDestId, openSheet, money } = ctx;
  const units = { hour: t("common.hour"), min: t("common.min") };
  const name = custom ? custom.name : dest.name[lang] || dest.name.en;
  const originLabel = originName;
  const overseas = dest.kind === "overseas";
  const totalKm = overseas ? directKm(origin, dest) : dest.driveKm;
  const hasKm = overseas || dest.driveKm > 0;

  return (
    <div className="page routepage">
      <div className="routebar">
        <button className="backbtn" type="button" onClick={onBack} aria-label={t("route.back")}>
          <Icon name="left" size={16} />
        </button>
        <div className="rbtx">
          <b>{custom ? custom.name : t("route.title")}</b>
          <small>
            {originLabel} → {name}
          </small>
        </div>
        <button className="rtlang" type="button" onClick={() => openSheet("lang")} aria-label={t("lang.title")}>
          {LANG_META[lang].code}
        </button>
      </div>

      {custom ? (
        <PlaceRoute ctx={ctx} place={custom} mode={mode} setMode={setMode} />
      ) : (
        <>
          <div className="rhero">
            <img src={dest.image} alt={name} />
            <span className="rshade" />
            <span className="rhtx">
              <span className="rhflag">
                <Flag code={dest.country} /> {t(`country.${dest.country}` as const)}
                {dest.flightMin
                  ? ` · ${t("dest.flight")} ${fmtDuration(dest.flightMin, units)}`
                  : ""}
              </span>
              <span className="rhname">{name}</span>
              <span className="rhtag">{dest.tagline[lang] || dest.tagline.en}</span>
            </span>
          </div>

          <div className="rstats">
            <div className="rstat">
              <span>{t("dest.km")}</span>
              <b className="num">
                {!hasKm ? (
                  "—"
                ) : (
                  <>
                    {overseas ? <small className="apx">{t("common.approx")}</small> : null}
                    {fmtNum(lang, totalKm)}
                    <small className="un">{t("common.km")}</small>
                  </>
                )}
              </b>
              {overseas ? <em className="rsub">{t("dest.kmDirect")}</em> : null}
            </div>
            <div className="rstat">
              <span>{t("dest.min")}</span>
              <b className="num">{fmtDuration(dest.transitMin, units)}</b>
            </div>
            <div className="rstat">
              <span>{t("dest.fare")}</span>
              <b className="num">{money(dest.transitFare)}~</b>
            </div>
          </div>

          <div className="modetabs" role="tablist" aria-label={t("route.title")}>
            {(["transit", "drive", "taxi"] as RouteMode[]).map((m) => (
              <button
                key={m}
                type="button"
                role="tab"
                aria-selected={mode === m}
                className={`mtab ${mode === m ? "on" : ""}`}
                onClick={() => setMode(m)}
              >
                <Icon name={m === "transit" ? "bus" : "car"} size={13} />
                {m === "transit" ? t("route.tab.transit") : m === "drive" ? t("route.tab.drive") : t("route.tab.taxi")}
              </button>
            ))}
          </div>

          {mode === "transit" ? <TransitRoutes ctx={ctx} dest={dest} /> : null}
          {mode === "drive" ? <DriveRoutes ctx={ctx} dest={dest} /> : null}
          {mode === "taxi" ? <TaxiRoutes ctx={ctx} dest={dest} /> : null}

          <div className="quickrow">
            <button
              className="quick"
              type="button"
              onClick={() => {
                setDestId(dest.id);
                ctx.setTab("explore");
                onBack();
              }}
            >
              <Icon name="bed" size={14} />
              {t("stay.stays")}
            </button>
            <button className="quick" type="button" onClick={() => openSheet("prep")}>
              <Icon name="shield" size={14} />
              {t("prep.title")}
            </button>
            <button className="quick" type="button" onClick={() => openSheet("pi")}>
              <Icon name="spark" size={14} />
              {t("pi.kick")}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

const AIRPORT_CODE: [string, string][] = [
  ["김포", "GMP"], ["인천", "ICN"], ["제주", "CJU"], ["나리타", "NRT"], ["하네다", "HND"],
  ["간사이", "KIX"], ["수완나품", "BKK"], ["다낭", "DAD"], ["노이바이", "HAN"], ["샤를드골", "CDG"],
  ["히스로", "LHR"], ["JFK", "JFK"], ["케네디", "JFK"], ["시드니", "SYD"], ["골드코스트", "OOL"],
  ["두바이", "DXB"], ["카이로", "CAI"], ["리우", "GIG"], ["과룰류스", "GRU"], ["응우라라이", "DPS"],
  ["타오위안", "TPE"], ["창이", "SIN"], ["푸둥", "PVG"], ["자이드", "AUH"], ["케이프타운", "CPT"],
  ["멜버른", "MEL"], ["퀸스타운", "ZQN"], ["밴쿠버", "YVR"], ["호놀룰루", "HNL"], ["LAX", "LAX"],
  ["레오나르도", "FCO"], ["엘 프라트", "BCN"], ["에세이사", "EZE"], ["쿠스코", "CUZ"],
];

/** 항공 구간에서 출발·도착 공항 코드를 찾는다 (라인 코드 → 공항 이름 → 여행지 공항) */
function flightCodes(leg: { line?: { ko: string; en: string }; from: { ko: string; en: string }; to: { ko: string; en: string } }, dest: Destination): [string, string] | null {
  const text = `${leg.line?.en ?? ""} ${leg.line?.ko ?? ""}`;
  const m = text.match(/([A-Z]{3})\s*[\u2192\-\u2013]\s*([A-Z]{3})/);
  if (m) return [m[1], m[2]];
  const codeOf = (s: string) => AIRPORT_CODE.find(([k]) => s.includes(k))?.[1] ?? (/[A-Z]{3}/.test(s) ? (s.match(/[A-Z]{3}/) as RegExpMatchArray)[0] : undefined);
  const from = codeOf(`${leg.from.ko} ${leg.from.en}`) ?? "ICN";
  const to = codeOf(`${leg.to.ko} ${leg.to.en}`) ?? dest.airport?.code;
  return to ? [from, to] : null;
}

function TransitRoutes({ ctx, dest }: { ctx: AppCtx; dest: Destination }) {
  const { t, lang, origin, money } = ctx;
  const [filter, setFilter] = useState<"all" | "bus" | "subway" | "mixed">("all");
  const [now, setNow] = useState<Date | null>(null);
  const units = { hour: t("common.hour"), min: t("common.min") };
  useEffect(() => setNow(new Date()), []);

  const routes = dest.routes.filter((r) => {
    if (filter === "all") return true;
    if (filter === "bus") return r.kind === "bus";
    if (filter === "subway") return r.kind === "subway" || r.kind === "train";
    return r.kind === "mixed";
  });

  const filters: { id: typeof filter; label: string }[] = [
    { id: "all", label: t("transit.filter.all") },
    { id: "bus", label: t("transit.filter.bus") },
    { id: "subway", label: t("transit.filter.subway") },
    { id: "mixed", label: t("transit.filter.mixed") },
  ];

  return (
    <>
      <div className="filterbar">
        {filters.map((f) => (
          <button
            key={f.id}
            className={`chip sm ${filter === f.id ? "on" : ""}`}
            onClick={() => setFilter(f.id)}
            type="button"
          >
            {f.label}
          </button>
        ))}
      </div>

      {routes.length === 0 ? <p className="section-note">{t("transit.empty")}</p> : null}

      {routes.map((r) => (
        <div className="routecard" key={r.id}>
          <div className="rtop">
            {r.badges.map((b) => (
              <span className="typebadge" key={b}>
                {t(`transit.${b}` as const)}
              </span>
            ))}
            <span className="done">
              {r.transfers === 0 ? t("transit.direct") : t("transit.transfers", { n: r.transfers })}
            </span>
            <span className="dur num">{fmtDuration(r.totalMin, units)}</span>
          </div>

          <div className="timeline">
            {r.legs.map((leg, i) => (
              <div className="leg" key={`${r.id}-${i}`}>
                <div className="legline">
                  <span
                    className="legdot"
                    style={{ borderColor: leg.color ?? "#1468EE", borderWidth: i === 0 || i === r.legs.length - 1 ? 3 : 2.5 }}
                  />
                  {i < r.legs.length - 1 ? <span className="legbar" style={{ background: leg.color ?? "#9db9f8" }} /> : null}
                </div>
                <div className="legbody">
                  <div className="l1">
                    <span className="linebadge" style={{ background: leg.color ?? "#1468EE" }}>
                      {leg.line ? pickBi(lang, leg.line) : t(`transit.leg.${leg.mode}` as const)}
                    </span>
                    <span className="nm">
                      {pickBi(lang, leg.from)} → {pickBi(lang, leg.to)}
                    </span>
                  </div>
                  <div className="tm">
                    {leg.mode === "flight" ? (
                      <>
                        {t("transit.flightDur", { dur: fmtDuration(leg.min, units) })}
                        {(() => {
                          const codes = flightCodes(leg, dest);
                          if (!codes) return null;
                          return (
                            <a
                              className="flightbtn"
                              href={googleFlights(codes[0], codes[1], lang)}
                              target="_blank"
                              rel="noreferrer"
                            >
                              <Icon name="plane" size={9} /> {t("transit.bookFlight")}
                              <Icon name="chev" size={7} />
                            </a>
                          );
                        })()}
                      </>
                    ) : (
                      <>
                        {t(`transit.leg.${leg.mode}` as const)} · {leg.min}
                        {t("common.min")}
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="rfoot">
            <span className="fare num">
              <small>{t("transit.fare")}</small>
              {money(r.fare)}
            </span>
            <span className="arr num">{now ? t("transit.arriveAt", { time: minutesToHHMM(now, r.totalMin) }) : ""}</span>
            <a className="gobtn" href={googleTransit(dest, origin)} target="_blank" rel="noreferrer">
              <Icon name="map" size={10} />
              {t("common.open")}
            </a>
          </div>
        </div>
      ))}

      <a className="googlebtn" href={googleTransit(dest, origin)} target="_blank" rel="noreferrer">
        <Icon name="map" size={15} />
        {t("transit.google")}
      </a>
      <p className="section-note">{t("transit.note")}</p>
    </>
  );
}

function navTiles(ctx: AppCtx, dest: Destination) {
  const { t, origin } = ctx;
  const overseas = dest.kind === "overseas";
  const ap = dest.airport;
  const start = overseas && ap ? { lat: ap.lat, lng: ap.lng } : origin;
  return [
    { key: "kakao", name: "카카오내비", sub: overseas ? t("drive.domesticOnly") : t("common.open"), color: "#FEE500", fg: "#191919", letter: "K", href: kakaoNav(dest), disabled: overseas },
    { key: "naver", name: "네이버지도", sub: t("common.open"), color: "#03C75A", fg: "#fff", letter: "N", href: naverDrive(dest, start), disabled: false },
    { key: "tmap", name: "TMAP", sub: overseas ? t("drive.domesticOnly") : t("common.open"), color: "#2A4EC7", fg: "#fff", letter: "T", href: tmapRoute(dest), disabled: overseas },
    { key: "kakaot", name: "카카오 T", sub: overseas ? t("drive.domesticOnly") : t("common.open"), color: "#FFD400", fg: "#191919", letter: "T", href: kakaoT(dest), disabled: overseas },
    { key: "uber", name: "Uber", sub: t("common.open"), color: "#111111", fg: "#fff", letter: "U", href: uber(dest, start), disabled: false },
    { key: "google", name: "Google Maps", sub: t("common.open"), color: "#4285F4", fg: "#fff", letter: "G", href: googleDrive(dest, start), disabled: false },
  ];
}

function NavGrid({ ctx, dest }: { ctx: AppCtx; dest: Destination }) {
  return (
    <div className="navgrid">
      {navTiles(ctx, dest).map((n) =>
        n.disabled ? (
          <div key={n.key} className="navtile disabled" aria-disabled="true">
            <span className="navlogo" style={{ background: n.color, color: n.fg }}>
              {n.letter}
            </span>
            <span className="nm">{n.name}</span>
            <span className="sub">{n.sub}</span>
          </div>
        ) : (
          <a key={n.key} className="navtile" href={n.href} target="_blank" rel="noreferrer">
            <span className="navlogo" style={{ background: n.color, color: n.fg }}>
              {n.letter}
            </span>
            <span className="nm">{n.name}</span>
            <span className="sub">{n.sub}</span>
          </a>
        )
      )}
    </div>
  );
}

function DriveRoutes({ ctx, dest }: { ctx: AppCtx; dest: Destination }) {
  const { t, lang, origin, originName } = ctx;
  const overseas = dest.kind === "overseas";
  const ap = dest.airport;
  const km = dest.driveKm;
  const cur = dest.currency;
  const fuel = Math.round((km / 13) * dest.fuelPerL);
  const toll = dest.toll;
  const taxi = Math.round(dest.taxiBase + km * dest.taxiPerKm);

  if (km === 0) {
    return (
      <>
        <div className="tipbox">
          <Icon name="info" size={13} />
          <span>
            {t("drive.noCar")}
            <br />
            {t("drive.ferry")}
          </span>
        </div>
        <NavGrid ctx={ctx} dest={dest} />
      </>
    );
  }

  return (
    <>
      <div className="metricgrid">
        <div className="bigtile">
          <div className="k">
            <Icon name="map" size={11} /> {overseas ? t("drive.airportShort") : t("drive.distance")}
          </div>
          <div className="v num">
            {fmtNum(lang, km)}
            <small>{t("common.km")}</small>
          </div>
          <div className="s">
            {overseas && ap ? t("drive.airportBasis", { airport: pickBi(lang, ap.name) }) : t("drive.sub")}
          </div>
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

      <div className="costcard">
        <div className="costrow">
          <span className="ic">
            <Icon name="fuel" size={15} />
          </span>
          <span className="ct">
            <span className="lb">{t("drive.fuel")}</span>
            <span className="sb">{t("drive.fuelNote", { price: fmtMoney(lang, dest.fuelPerL, cur) })}</span>
          </span>
          <span className="val num">{fmtMoney(lang, fuel, cur)}</span>
        </div>
        <div className="costrow">
          <span className="ic">
            <Icon name="toll" size={15} />
          </span>
          <span className="ct">
            <span className="lb">{t("drive.toll")}</span>
            <span className="sb">{toll > 0 ? t("drive.tollNote") : t("drive.noToll")}</span>
          </span>
          <span className="val num">{fmtMoney(lang, toll, cur)}</span>
        </div>
        <div className="costrow">
          <span className="ic">
            <Icon name="taxi" size={15} />
          </span>
          <span className="ct">
            <span className="lb">{t("drive.taxi")}</span>
            <span className="sb">
              {t("drive.taxiFareNote", { base: fmtMoney(lang, dest.taxiBase, cur), perKm: fmtMoney(lang, dest.taxiPerKm, cur) })}
            </span>
          </span>
          <span className="val num">{fmtMoney(lang, taxi, cur)}</span>
        </div>
        <div className="costrow total">
          <span className="ic">
            <Icon name="wallet" size={15} />
          </span>
          <span className="ct">
            <span className="lb">{t("drive.total")}</span>
            <span className="sb">{`${t("drive.fuel")} + ${t("drive.toll")}`}</span>
          </span>
          <span className="val num">{fmtMoney(lang, fuel + toll, cur)}</span>
        </div>
      </div>

      <div className="sechead sm">
        <span className="shico blue">
          <Icon name="map" size={12} />
        </span>
        <b className="shtitle sm">{t("drive.nav")}</b>
      </div>
      <NavGrid ctx={ctx} dest={dest} />
      <div className="tipbox">
        <Icon name="info" size={13} />
        <span>
          {overseas ? t("drive.rentalNote") : t("drive.navSub")}
          <br />
          {t("drive.taxiNote")}
        </span>
      </div>
      <p className="section-note">
        {origin.q ? origin.q : originName} → {dest.name[lang] || dest.name.en}
      </p>
    </>
  );
}

function TaxiRoutes({ ctx, dest }: { ctx: AppCtx; dest: Destination }) {
  const { t, lang, origin } = ctx;
  const overseas = dest.kind === "overseas";
  const ap = dest.airport;
  const start = overseas && ap ? { lat: ap.lat, lng: ap.lng } : origin;
  const km = dest.driveKm;
  const cur = dest.currency;
  const taxi = Math.round(dest.taxiBase + km * dest.taxiPerKm);
  const grabCity = isGrabCountry(dest.country);

  return (
    <>
      <div className="taxitop">
        <div className="k">{t("drive.taxi")}</div>
        <div className="v num">
          {km > 0 ? fmtMoney(lang, taxi, cur) : "—"}
          <small>{km > 0 ? `~ · ${fmtNum(lang, km)}${t("common.km")}` : ""}</small>
        </div>
        <div className="s">{km > 0 ? t("drive.taxiNote") : t("drive.noCar")}</div>
      </div>
      <div className="carall">
        <a className="carapp" href={kakaoT(dest)} target="_blank" rel="noreferrer">
          <span className="navlogo" style={{ background: "#FFD400", color: "#191919" }}>
            T
          </span>
          <span className="ca">
            <b>카카오 T</b>
            <small>{overseas ? t("drive.domesticOnly") : t("route.tab.taxi")}</small>
          </span>
          <span className="cago">{t("common.open")}</span>
        </a>
        <a className="carapp" href={grabCity ? grabTransport(dest.country) : uber(dest, start)} target="_blank" rel="noreferrer">
          <span className="navlogo" style={{ background: grabCity ? "#00B14F" : "#111", color: "#fff" }}>
            {grabCity ? "G" : "U"}
          </span>
          <span className="ca">
            <b>{grabCity ? "Grab" : "Uber"}</b>
            <small>{grabCity ? t("drive.grabSub") : t("route.tab.taxi")}</small>
          </span>
          <span className="cago">{t("common.open")}</span>
        </a>
        <a className="carapp" href={googleSearchText(`${dest.name.en} taxi`)} target="_blank" rel="noreferrer">
          <span className="navlogo" style={{ background: "#4285F4", color: "#fff" }}>
            G
          </span>
          <span className="ca">
            <b>Google Maps</b>
            <small>{t("common.open")}</small>
          </span>
          <span className="cago">{t("common.open")}</span>
        </a>
      </div>
      <div className="tipbox">
        <Icon name="info" size={13} />
        <span>{grabCity ? t("drive.grabNote") : t("drive.taxiNote")}</span>
      </div>
    </>
  );
}

/* ------------------------------------------------------- WORLD PLACE ROUTE */
function PlaceRoute({
  ctx,
  place,
  mode,
  setMode,
}: {
  ctx: AppCtx;
  place: Place;
  mode: RouteMode;
  setMode: (m: RouteMode) => void;
}) {
  const { t, lang, origin, originName, checks, toggleCheck, money, moneyRange } = ctx;
  const units = { hour: t("common.hour"), min: t("common.min") };
  const cc = (place.cc ?? "").toLowerCase();
  const hasLL = typeof place.lat === "number" && typeof place.lon === "number";
  const km = hasLL ? haversineKm(origin, { lat: place.lat as number, lon: place.lon as number }) : 0;
  /* 해외(항공) 구간인지 — 국내여도 300km가 넘으면 항공편 안내 */
  const intl = needsFlight(cc, km);
  /* 국내 이동(자동차·고속버스)으로 계산할지 — cc가 비어 있어도 300km 이내면 국내 */
  const kr = isDomesticPlace(cc) || (!intl && hasLL);
  const mins = kr ? driveEstimateMin(km) : flightEstimateMin(km);
  const fare = fareEstimateKrw(km);
  const domFare = kr ? domesticFareKrw(km) : null;
  const apps: RideApp[] = kr ? ["kakao"] : rideApps(cc);
  const prep = prepForCc(cc, PREP_BY_COUNTRY) as PrepItemKey[];
  const done = prep.filter((i) => checks[`${cc}:${i}`]).length;
  const ota = otaSearchText(place.name);
  const from = origin.q ?? originName;
  const placeCountry = place.country || t("search.worldwide");
  const driveMin = km > 0 ? driveEstimateMin(km) : 0;
  const depCode = departureAirport(origin.id);
  const hero = place.img || fallbackPhoto(cc);

  const rideTile = (app: RideApp) => {
    const cfg: Record<RideApp, { nm: string; sub: string; color: string; fg: string; letter: string; href: string }> = {
      kakao: { nm: "카카오 T", sub: t("route.tab.taxi"), color: "#FFD400", fg: "#191919", letter: "T", href: kakaoTPlace(place) },
      grab: { nm: "Grab", sub: t("drive.grabSub"), color: "#00B14F", fg: "#fff", letter: "G", href: grabHome(cc) },
      didi: { nm: "디디추싱", sub: t("drive.didiSub"), color: "#FF7D41", fg: "#fff", letter: "D", href: DIDI_LINK },
      uber: { nm: "Uber", sub: t("route.tab.taxi"), color: "#111111", fg: "#fff", letter: "U", href: uberPlace(origin, place) },
    };
    const c = cfg[app];
    return (
      <a className="carapp" key={app} href={c.href} target="_blank" rel="noreferrer">
        <span className="navlogo" style={{ background: c.color, color: c.fg }}>
          {c.letter}
        </span>
        <span className="ca">
          <b>{c.nm}</b>
          <small>{c.sub}</small>
        </span>
        <span className="cago">{t("common.open")}</span>
      </a>
    );
  };

  return (
    <div className="freeroute">
      <div className="rhero phero">
        <img
          src={hero}
          alt={place.name}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={(e) => {
            const el = e.currentTarget;
            el.onerror = null;
            el.src = fallbackPhoto(cc);
          }}
        />
        <span className="rshade" />
        <span className="rhtx">
          <span className="rhflag">
            {cc ? <Flag code={cc} /> : <Icon name="globe" size={10} />} {placeCountry}
          </span>
          <span className="rhname">{place.name}</span>
          {place.detail && place.detail !== placeCountry ? <span className="rhtag">{place.detail}</span> : null}
        </span>
      </div>

      <div className="rstats">
        <div className="rstat">
          <span>{t("dest.km")}</span>
          <b className="num">
            {hasLL ? (
              <>
                <small className="apx">{t("common.approx")}</small>
                {fmtNum(lang, km)}
                <small className="un">{t("common.km")}</small>
              </>
            ) : (
              "—"
            )}
          </b>
          {hasLL ? <em className="rsub">{t("dest.kmDirect")}</em> : null}
        </div>
        <div className="rstat">
          <span>{t("dest.min")}</span>
          <b className="num">{hasLL ? fmtDuration(mins, units) : "—"}</b>
          {hasLL ? <em className="rsub">{kr ? t("place.domesticEst") : t("place.flightEst")}</em> : null}
        </div>
        <div className="rstat">
          <span>{t("dest.fare")}</span>
          <b className="num">
            {!hasLL ? "—" : domFare ? `${moneyRange(domFare.low, domFare.high)}` : `${money(fare)}~`}
          </b>
        </div>
      </div>

      {intl ? (
        <div className="flightseg">
          <span className="fico">
            <Icon name="plane" size={16} />
          </span>
          <span className="ftx">
            <b>
              {depCode} → {place.name}
            </b>
            <small>
              {t("place.fromKorea")} · {t("place.flightEst")} {hasLL ? fmtDuration(mins, units) : "—"}
            </small>
          </span>
          <a className="flightbtn fbook" href={googleFlightsToCity(place.name, lang)} target="_blank" rel="noreferrer">
            <Icon name="plane" size={9} /> {t("transit.bookFlight")}
            <Icon name="chev" size={7} />
          </a>
        </div>
      ) : null}

      <div className="modetabs" role="tablist" aria-label={t("route.title")}>
        {(["transit", "drive", "taxi"] as RouteMode[]).map((m) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={mode === m}
            className={`mtab ${mode === m ? "on" : ""}`}
            onClick={() => setMode(m)}
          >
            <Icon name={m === "transit" ? "bus" : "car"} size={13} />
            {m === "transit" ? t("route.tab.transit") : m === "drive" ? t("route.tab.drive") : t("route.tab.taxi")}
          </button>
        ))}
      </div>

      {mode === "transit" ? (
        <>
          <div className="tipbox">
            <Icon name="info" size={13} />
            <span>
              <b>{t("route.freeTitle")}</b>
              <br />
              {kr ? t("place.domesticTransit") : t("route.freeNote")}
            </span>
          </div>
          {kr ? (
            <div className="navgrid">
              <a className="navtile" href={naverSearchPlace(place)} target="_blank" rel="noreferrer">
                <span className="navlogo" style={{ background: "#03C75A", color: "#fff" }}>
                  N
                </span>
                <span className="nm">네이버지도</span>
                <span className="sub">{t("common.open")}</span>
              </a>
              <a className="navtile" href={kakaoSearchPlace(place)} target="_blank" rel="noreferrer">
                <span className="navlogo" style={{ background: "#FEE500", color: "#191919" }}>
                  K
                </span>
                <span className="nm">카카오맵</span>
                <span className="sub">{t("common.open")}</span>
              </a>
            </div>
          ) : (
            <a className="googlebtn" href={googleDirPlace(origin, place, "transit")} target="_blank" rel="noreferrer">
              <Icon name="map" size={15} />
              {t("transit.google")}
            </a>
          )}
        </>
      ) : null}

      {mode === "drive" ? (
        <>
          <div className="metricgrid">
            <div className="bigtile">
              <div className="k">
                <Icon name="map" size={11} /> {t("drive.distance")}
              </div>
              <div className="v num">
                {hasLL ? fmtNum(lang, km) : "—"}
                {hasLL ? <small>{t("common.km")}</small> : null}
              </div>
              <div className="s">{t("dest.kmDirect")}</div>
            </div>
            <div className="bigtile">
              <div className="k">
                <Icon name="clock" size={11} /> {t("drive.time")}
              </div>
              <div className="v num">{hasLL && km <= 1500 ? fmtDuration(driveMin, units) : "—"}</div>
              <div className="s">{kr ? t("place.domesticEst") : t("common.estimate")}</div>
            </div>
          </div>
          {kr ? (
            <>
              <div className="sechead sm">
                <span className="shico blue">
                  <Icon name="map" size={12} />
                </span>
                <b className="shtitle sm">{t("drive.nav")}</b>
              </div>
              <div className="navgrid">
                <a className="navtile" href={kakaoNavPlace(place)} target="_blank" rel="noreferrer">
                  <span className="navlogo" style={{ background: "#FEE500", color: "#191919" }}>
                    K
                  </span>
                  <span className="nm">카카오내비</span>
                  <span className="sub">{t("common.open")}</span>
                </a>
                <a className="navtile" href={naverDrivePlace(origin, place)} target="_blank" rel="noreferrer">
                  <span className="navlogo" style={{ background: "#03C75A", color: "#fff" }}>
                    N
                  </span>
                  <span className="nm">네이버지도</span>
                  <span className="sub">{t("common.open")}</span>
                </a>
                <a className="navtile" href={tmapRoutePlace(place)} target="_blank" rel="noreferrer">
                  <span className="navlogo" style={{ background: "#2A4EC7", color: "#fff" }}>
                    T
                  </span>
                  <span className="nm">TMAP</span>
                  <span className="sub">{t("common.open")}</span>
                </a>
                <a className="navtile" href={kakaoTPlace(place)} target="_blank" rel="noreferrer">
                  <span className="navlogo" style={{ background: "#FFD400", color: "#191919" }}>
                    T
                  </span>
                  <span className="nm">카카오 T</span>
                  <span className="sub">{t("common.open")}</span>
                </a>
                <a className="navtile" href={googleDirPlace(origin, place, "driving")} target="_blank" rel="noreferrer">
                  <span className="navlogo" style={{ background: "#4285F4", color: "#fff" }}>
                    G
                  </span>
                  <span className="nm">Google Maps</span>
                  <span className="sub">{t("common.open")}</span>
                </a>
              </div>
              <div className="tipbox">
                <Icon name="info" size={13} />
                <span>{t("place.domesticNote")}</span>
              </div>
            </>
          ) : (
            <>
              <div className="tipbox">
                <Icon name="info" size={13} />
                <span>{t("drive.rentalNote")}</span>
              </div>
              <a className="googlebtn" href={googleDirPlace(origin, place, "driving")} target="_blank" rel="noreferrer">
                <Icon name="map" size={15} />
                Google Maps · {t("common.open")}
              </a>
            </>
          )}
        </>
      ) : null}

      {mode === "taxi" ? (
        <>
          <div className="carall">{apps.map((a) => rideTile(a))}</div>
          <div className="tipbox">
            <Icon name="info" size={13} />
            <span>{apps.includes("grab") ? t("drive.grabNote") : t("drive.taxiNote")}</span>
          </div>
          <a className="googlebtn" href={googlePlaceView(place)} target="_blank" rel="noreferrer">
            <Icon name="map" size={15} />
            Google Maps · {t("common.open")}
          </a>
        </>
      ) : null}

      <div className="sechead sm">
        <span className="shico blue">
          <Icon name="bed" size={12} />
        </span>
        <b className="shtitle sm">{t("dest.stay")}</b>
      </div>
      <div className="navgrid">
        <a className="navtile" href={ota.agoda} target="_blank" rel="noreferrer">
          <span className="navlogo" style={{ background: "#F04E4E", color: "#fff" }}>
            A
          </span>
          <span className="nm">{t("stay.ota.agoda")}</span>
          <span className="sub">{t("stay.stays")}</span>
        </a>
        <a className="navtile" href={ota.booking} target="_blank" rel="noreferrer">
          <span className="navlogo" style={{ background: "#003580", color: "#fff" }}>
            B
          </span>
          <span className="nm">{t("stay.ota.booking")}</span>
          <span className="sub">{t("stay.stays")}</span>
        </a>
        <a className="navtile" href={googleSearchText(`${place.name} 맛집`)} target="_blank" rel="noreferrer">
          <span className="navlogo" style={{ background: "#0BA360", color: "#fff" }}>
            <Icon name="search" size={15} />
          </span>
          <span className="nm">{t("food.map")}</span>
          <span className="sub">{t("common.open")}</span>
        </a>
        <a className="navtile" href={googlePlaceView(place)} target="_blank" rel="noreferrer">
          <span className="navlogo" style={{ background: "#4285F4", color: "#fff" }}>
            M
          </span>
          <span className="nm">Google Maps</span>
          <span className="sub">{t("common.open")}</span>
        </a>
      </div>

      <div className="sechead sm">
        <span className="shico blue">
          <Icon name="shield" size={12} />
        </span>
        <b className="shtitle sm">{t("prep.title")}</b>
        <span className="pipill">{t("prep.progress", { done, total: prep.length })}</span>
      </div>
      <div className="checklist card">
        {prep.map((item) => (
          <CheckRow
            key={item}
            on={!!checks[`${cc}:${item}`]}
            name={t(`item.${item}` as const)}
            why={t(prepWhyKey(cc as Destination["country"], item))}
            onToggle={() => toggleCheck(cc, item)}
          />
        ))}
      </div>
      <p className="section-note">
        {from} → {place.name} · {t("footer.note")}
      </p>
      {place.imgPage ? (
        <p className="photocred">
          <a href={place.imgPage} target="_blank" rel="noreferrer">
            {t("place.photoCredit")}
          </a>
        </p>
      ) : null}
    </div>
  );
}
