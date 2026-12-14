import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";
import { isLang } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "개인정보처리방침 · 세계여행",
  description:
    "세계여행(World Travel) 개인정보처리방침 — Pi 로그인, 기기 저장 데이터, π 결제, 외부 서비스 이용 안내 (12개국어).",
};

export default async function PrivacyPage({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string }>;
}) {
  const { lang } = await searchParams;
  return <LegalPage kind="privacy" initialLang={isLang(lang) ? lang : "ko"} />;
}
