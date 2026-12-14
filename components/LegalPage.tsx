"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { LANGS, LANG_META, isLang, type Lang } from "@/lib/i18n";
import { BIZ, PRIVACY, TERMS } from "@/lib/legal";

/** /privacy · /terms — 12개국어로 같은 문서를 보여 준다 (?lang=xx 또는 앱에서 고른 언어) */
export default function LegalPage({
  kind,
  initialLang = "ko",
}: {
  kind: "privacy" | "terms";
  initialLang?: Lang;
}) {
  /* ?lang=xx 로 들어오면 서버가 그 언어로 먼저 그린다. 없을 때만 앱에서 고른 언어를 따른다. */
  const [lang, setLang] = useState<Lang>(initialLang);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("lang")) return;
    try {
      const saved = localStorage.getItem("wt_lang_v1");
      if (isLang(saved)) setLang(saved);
    } catch {
      /* 저장소를 못 읽으면 한국어 */
    }
  }, []);

  const doc = (kind === "privacy" ? PRIVACY : TERMS)[lang];
  const otherHref = kind === "privacy" ? "/terms" : "/privacy";
  const otherLabel = kind === "privacy" ? TERMS[lang].title : PRIVACY[lang].title;

  const pick = (l: Lang) => {
    setLang(l);
    try {
      const u = new URL(window.location.href);
      u.searchParams.set("lang", l);
      window.history.replaceState(null, "", u.toString());
    } catch {
      /* 주소 변경은 실패해도 화면 언어는 바뀐다 */
    }
  };

  return (
    <div className="legal">
      <div className="legalbar">
        <Link href="/" className="legalback">
          ← {BIZ.appKo}
        </Link>
        <div className="legallang" role="group" aria-label="Language">
          {LANGS.map((l) => (
            <button
              key={l}
              type="button"
              className={l === lang ? "on" : ""}
              onClick={() => pick(l)}
              aria-pressed={l === lang}
            >
              {LANG_META[l].code}
            </button>
          ))}
        </div>
      </div>

      <article className="legalart">
        <h1>{doc.title}</h1>
        <p className="legaldate">{doc.updated}</p>
        <p className="legalintro">{doc.intro}</p>

        {doc.sections.map((s) => (
          <section key={s.h}>
            <h2>{s.h}</h2>
            <p>{s.p}</p>
          </section>
        ))}

        <div className="legalbiz">
          <h2>{doc.bizTitle}</h2>
          <dl>
            <dt>{doc.labels.app}</dt>
            <dd>
              {BIZ.appKo} · {BIZ.appEn}
            </dd>
            <dt>{doc.labels.company}</dt>
            <dd>
              {BIZ.companyKo} ({BIZ.companyEn})
            </dd>
            <dt>{doc.labels.regNo}</dt>
            <dd>{BIZ.regNo}</dd>
            <dt>{doc.labels.contact}</dt>
            <dd>
              <a href={`mailto:${BIZ.email}`}>{BIZ.email}</a>
            </dd>
          </dl>
          <p className="legalurl">{BIZ.url}</p>
        </div>

        <div className="legalfoot">
          <Link href={otherHref}>{otherLabel}</Link>
          <Link href="/">{BIZ.appKo} · {BIZ.appEn}</Link>
        </div>
      </article>
    </div>
  );
}
