"use client";

import { useMemo } from "react";
import Icon from "./Icons";
import { CheckRow, Flag, Ring } from "./ui";
import { PREP_BY_COUNTRY } from "@/lib/data/destinations";
import { prepWhyKey } from "@/lib/data/prep";
import { buildBudget, buildItinerary, rideAppName, rideAppNameFor, transitPass, transitPassFor } from "@/lib/itinerary";
import type { BudgetRow, DayPlan } from "@/lib/itinerary";
import { fmtMoney } from "@/lib/format";
import { placeTravel, prepForCc } from "@/lib/place";
import { buildPlaceBudget, buildPlaceItinerary, placeTraits } from "@/lib/placeplan";
import type { PrepItemKey } from "@/lib/types";
import type { AppCtx } from "./context";

/** 일정 탭이 그리는 데 필요한 값 — 데이터셋 도시와 검색 도시가 같은 화면을 쓴다 */
interface PlanData {
  flag: string | null;
  countryText: string;
  /** 준비물 안내 문장에 쓸 나라 이름 (국내는 '대한민국', 화면 표시는 '국내 검색') */
  prepCountry?: string;
  name: string;
  prep: PrepItemKey[];
  checkKey: string;
  plan: DayPlan[];
  budget: { rows: BudgetRow[]; localTotal: string };
  pass: string;
  app: string;
  note?: string;
}

function PlanScreen({ ctx, data }: { ctx: AppCtx; data: PlanData }) {
  const { t, checks, toggleCheck, resetChecks, piUnlocked, openSheet, points, pointsCost, spendPoints } = ctx;
  const { flag, countryText, prepCountry, name, prep, checkKey, plan, budget, pass, app, note } = data;
  const done = prep.filter((i) => checks[`${checkKey}:${i}`]).length;
  const total = prep.length;
  const pct = total ? (done / total) * 100 : 0;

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

      {note ? <p className="section-note">{note}</p> : null}

      <div className="prephero">
        <div className="prepheroTop">
          <div>
            <div className="kick">
              <Icon name="shield" size={11} /> {t("prep.kick")}
            </div>
            <div className="ti">
              {flag ? <Flag code={flag} /> : <Icon name="globe" size={11} />} {countryText} · {name}
            </div>
            <div className="ds">{t("prep.sub", { country: prepCountry ?? countryText })}</div>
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
        {prep.map((item) => (
          <CheckRow
            key={item}
            on={!!checks[`${checkKey}:${item}`]}
            name={t(`item.${item}` as const)}
            why={t(prepWhyKey(checkKey as never, item))}
            onToggle={() => toggleCheck(checkKey, item)}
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
          <button className="pointsrow" type="button" disabled={points < pointsCost} onClick={() => spendPoints()}>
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
              {t("plan.tipApp", { app })}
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

/** 데이터셋 여행지 일정 */
function DestPlan({ ctx }: { ctx: AppCtx }) {
  const { t, lang, dest, money } = ctx;
  const data = useMemo<PlanData>(
    () => ({
      flag: dest.country,
      countryText: t(`country.${dest.country}` as const),
      name: dest.name[lang] || dest.name.en,
      prep: dest.prep,
      checkKey: dest.country,
      plan: buildItinerary(dest, t, lang),
      budget: buildBudget(dest, t, fmtMoney, money, lang),
      pass: transitPass(dest),
      app: rideAppName(dest),
    }),
    [dest, t, lang, money]
  );
  return <PlanScreen ctx={ctx} data={data} />;
}

/** 검색으로 연 도시(동적 검색) 일정 — 그 도시 이름·국가·지형에 맞춰 만든다 */
function PlacePlan({ ctx }: { ctx: AppCtx }) {
  const { t, lang, planPlace, origin, money, moneyRange } = ctx;
  const place = planPlace!;
  const travel = placeTravel(place, origin);
  const traits = placeTraits(place);
  const data = useMemo<PlanData>(() => {
    const opts = { kr: travel.kr, intl: travel.intl, coastal: traits.coastal, km: travel.km };
    const countryText = travel.kr ? t("search.domestic") : place.country || t("search.worldwide");
    return {
      flag: travel.cc || null,
      countryText,
      prepCountry: travel.kr ? t("country.kr") : countryText,
      name: place.name,
      prep: prepForCc(travel.cc, PREP_BY_COUNTRY) as PrepItemKey[],
      checkKey: travel.cc || place.cc || "",
      plan: buildPlaceItinerary(place, opts, t, lang),
      budget: buildPlaceBudget(opts, t, money, moneyRange),
      pass: transitPassFor(travel.cc),
      app: rideAppNameFor(travel.cc),
      note: t("plan.placeNote"),
    };
  }, [place, travel.cc, travel.kr, travel.intl, travel.km, traits.coastal, t, lang, money, moneyRange]);
  return <PlanScreen ctx={ctx} data={data} />;
}

/* -------------------------------------------------------------------- PLAN */
export function PlanTab({ ctx }: { ctx: AppCtx }) {
  return ctx.planPlace ? <PlacePlan ctx={ctx} /> : <DestPlan ctx={ctx} />;
}
