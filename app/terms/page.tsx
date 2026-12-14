import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";
import { isLang } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "이용약관 · 세계여행",
  description:
    "세계여행(World Travel) 이용약관 — 서비스 내용, 예상 정보의 한계, π 결제와 포인트, 외부 링크 (12개국어).",
};

export default async function TermsPage({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string }>;
}) {
  const { lang } = await searchParams;
  return <LegalPage kind="terms" initialLang={isLang(lang) ? lang : "ko"} />;
}
