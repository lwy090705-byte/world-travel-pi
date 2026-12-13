import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://world-travel-pi.vercel.app"),
  title: "세계여행 · 국내·해외 여행 길찾기 & 추천",
  description:
    "출발지부터 도착지까지 대중교통·자동차·택시 길찾기, 주변 숙소·맛집, 나라별 준비물 체크리스트를 12개국어로. Pi 프리미엄 맞춤 일정까지.",
  applicationName: "세계여행",
  manifest: "/manifest.webmanifest",
  openGraph: {
    title: "세계여행 · 어디로 떠나볼까요?",
    description:
      "국내·해외 추천 여행지, 대중교통·자동차·택시 길찾기, 주변 숙소·맛집, 나라별 준비물 체크리스트",
    type: "website",
    images: ["/images/dest-tokyo.webp"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#1F62F5",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
