# 세계여행 · World Travel

국내·해외 여행지를 고르면 **대중교통·자동차·택시 길찾기, 주변 숙소·맛집, 나라별 준비물 체크리스트, Pi 프리미엄 맞춤 일정**까지 한 화면에서 이어지는 모바일 웹앱입니다.

- 12개국어: 한국어 · English · 日本語 · 中文 · Español · Français · Deutsch · Português · Tiếng Việt · ไทย · Bahasa Indonesia · Русский
- 11개 여행지: 강릉 · 부산 · 제주 · 경주 · 도쿄 · 오사카 · 방콕 · 파리 · 런던 · 뉴욕 · 다낭
- Next.js 16 App Router · TypeScript · Tailwind CSS v4

## 화면

| 탭 | 내용 |
| --- | --- |
| 추천여행지 | 출발지·도착지 선택/스왑, 국내·해외 추천 카드, Pi 프리미엄, 준비물 진행률 |
| 대중교통 | 전체/버스/지하철/버스+지하철 필터, 구간 컬러 타임라인, 요금·도착 시각, Google Maps 실시간 길찾기 |
| 자동차·택시 | 거리·시간·주유비·통행료·예상 택시비, 카카오내비·네이버지도·TMAP·카카오 T·Uber·Google Maps 연결 |
| 숙소·맛집 | 도착지별 추천 숙소(1박 최저가·평점·야놀자/여기어때/아고다/부킹닷컴)와 주변 맛집(대표 메뉴·1인 비용·지도/예약) |

도착지를 누르면 여행지 상세 시트가 열리고, 출발 전 준비물을 바로 체크할 수 있습니다. 체크 상태는 `localStorage`에 저장됩니다.

## 배포

- 운영: https://world-travel-pi.vercel.app (Vercel · GitHub `main` 자동 배포)
- 저장소: https://github.com/lwy090705-byte/world-travel-pi

## 실행

```bash
npm install
npm run dev        # http://localhost:3000
npm run build
npm start
npm run typecheck  # tsc --noEmit
```

## 검증

```bash
# 프로덕션 서버를 띄운 뒤 (기본 http://127.0.0.1:3100)
python3 scripts/e2e.py
```

Playwright(390×844)로 12개국어 × 9개 화면을 돌며 텍스트 잘림·가로 오버플로·콘솔 오류를 검사하고 `downloads/world-travel-live/`에 스크린샷을 남깁니다.

## Pi 프리미엄 결제

`lib/pi.ts`가 Pi Browser의 `Pi.authenticate` → `Pi.createPayment` 흐름을 감싸고, 서버 라우트가 승인/완료를 처리합니다.

- `POST /api/pi/approve` `{ paymentId }`
- `POST /api/pi/complete` `{ paymentId, txid }`

실제 결제를 켜려면 Vercel 환경변수에 이 앱의 Pi 개발자 포털 API 키를 넣으세요.

```
PI_API_KEY=<Pi Mainnet API key>
```

키가 없으면 두 라우트는 `501`을 돌려주고, UI는 Pi Browser 미접속 시 안내 문구만 보여 줍니다.

## 이미지

여행지·음식·숙소 사진은 Wikimedia Commons의 자유 라이선스 이미지와 시안 제작 이미지를 WebP로 최적화해 사용했습니다. 자세한 출처는 `/credits`와 `ATTRIBUTIONS.md`를 참고하세요. 국가 깃발은 [flagcdn.com](https://flagcdn.com)을 사용했습니다.

## 구조

```
app/            라우트, API, 글로벌 스타일
components/     TravelApp 셸, 4개 탭, 시트(언어/여행지/준비물/Pi)
lib/i18n/       12개국어 사전
lib/data/       여행지·숙소·맛집·경로·준비물 데이터
lib/links.ts    지도·내비·예약 딥링크
lib/pi.ts       Pi SDK 브리지
scripts/        이미지 수집, Playwright 검증
```
