import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://world-travel-pi.vercel.app"),
  title: "세계여행 · 국내·해외 여행 길찾기 & 추천",
  description:
    "출발지부터 도착지까지 대중교통·자동차·택시 길찾기, 주변 숙소·맛집, 나라별 준비물 체크리스트를 12개국어로. Pi 프리미엄 맞춤 일정까지.",
  applicationName: "세계여행",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icon-192.png", sizes: "192x192", type: "image/png" }],
  },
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
  themeColor: "#1F62F5",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>
        {/* Pi Browser는 window.Pi를 자동 주입하지 않는다 — 공식 SDK를 직접 실어야 한다 */}
        <Script src="https://sdk.minepi.com/pi-sdk.js" strategy="afterInteractive" />
        {children}
      </body>
    </html>
  );
}
