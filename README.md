# 세계여행 · World Travel

국내·해외 여행지를 고르면 **대중교통·자동차·택시 길찾기, 주변 숙소·맛집, 나라별 준비물 체크리스트, Pi 프리미엄 맞춤 일정**까지 한 화면에서 이어지는 모바일 웹앱입니다.

- 12개국어: 한국어 · English · 日本語 · 中文 · Español · Français · Deutsch · Português · Tiếng Việt · ไทย · Bahasa Indonesia · Русский
- 17개 여행지 · 7개 권역: 국내(강릉·부산·제주·경주) · 아시아(도쿄·오사카·방콕·다낭) · 유럽(파리·런던) · 북미(뉴욕) · 남미(리우·상파울루) · 오세아니아(시드니·골드코스트) · 중동·아프리카(두바이·카이로)
- Next.js 16 App Router · TypeScript · Tailwind CSS v4

## 화면

| 하단 탭 | 내용 |
| --- | --- |
| 홈 | 3D 골드 타이틀 히어로, 실시간 π 시세 배지(1 π ≈ ₩), 검색 입력(자동완성·자유 입력)·출발↔도착 스왑, 출발·경로 보기 CTA, 권역 필터(전체/국내/아시아/유럽/북미/남미/오세아니아/중동·아프리카), 인기 여행지 카드(원화 + ≈π), 이달의 행사·축제(월 선택) |
| 탐색 | 권역별 전체 여행지, 도착지별 추천 숙소(야놀자/여기어때/아고다/부킹닷컴)와 주변 맛집(지도/예약) |
| 일정 | 나라별 준비물 체크리스트(1줄 설명) + Pi 프리미엄 3일 일정 |
| 마이 | 출발지·언어·Pi 상태·실시간 시세·사진 출처 |

`출발 · 경로 보기` 또는 여행지 카드를 누르면 경로 화면이 열립니다: 대중교통(버스/지하철/버스+지하철 필터, 구간 타임라인, Google Maps) · 자동차(거리·시간·주유비·통행료·택시비, 카카오내비·네이버지도·TMAP·카카오 T·Uber·Google Maps) · 택시 호출. 검색창에 없는 도시는 자유 입력으로 외부 지도(Google Maps·Uber·아고다·부킹닷컴)에 바로 연결됩니다. 검색으로 찾은 해외 도시는 위키백과 대표 사진과 함께 `출발 공항 → 도시` 항공 구간·항공권 시간·예약 버튼이 표시되고, 장춘·북경 같은 한자식 도시 이름도 국가명 없이 바로 찾습니다.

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

## 실시간 π 시세

`GET /api/pi-price`가 OKX PI/USDT와 USD/KRW 환율을 5분 캐시로 묶어 `{ piKrw, piUsd, usdKrw, source }`를 돌려줍니다. 실패하면 기준값(₩75)으로 안전하게 떨어지고, 화면 배지는 실시간 여부에 따라 `실시간`/`참고`로 표시됩니다.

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
