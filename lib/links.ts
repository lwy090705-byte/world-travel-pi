import type { Destination, Food, Stay } from "./types";
import type { Lang } from "./i18n";

/** 출발지 이름 — 화면 언어별 표기 (12개국어) */
export type OriginLabel = Partial<Record<Lang, string>> & { ko: string; en: string };
export interface OriginPointBase {
  id: string;
  label: OriginLabel;
  lat: number;
  lng: number;
  q?: string;
}

export interface LatLng {
  lat: number;
  lng: number;
}

const enc = encodeURIComponent;

/** 두 좌표 사이 대권(직선) 거리 km — 10km 단위 반올림. 해외 총거리 표시에 쓴다. */
export function directKm(a: LatLng, b: LatLng): number {
  const R = 6371.0088;
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return Math.round((2 * R * Math.asin(Math.sqrt(h))) / 10) * 10;
}

export function googleTransit(dest: Destination, origin: LatLng & { q?: string }): string {
  const from = origin.q ? enc(origin.q) : `${origin.lat},${origin.lng}`;
  return `https://www.google.com/maps/dir/?api=1&origin=${from}&destination=${dest.lat},${dest.lng}&travelmode=transit`;
}

export function googleDrive(dest: Destination, origin: LatLng & { q?: string }): string {
  const from = origin.q ? enc(origin.q) : `${origin.lat},${origin.lng}`;
  return `https://www.google.com/maps/dir/?api=1&origin=${from}&destination=${dest.lat},${dest.lng}&travelmode=driving`;
}

/** 자유 입력 도시·장소용 구글 길찾기 */
export function googleDirText(origin: string, dest: string, mode: "transit" | "driving" | "walking" = "transit"): string {
  return `https://www.google.com/maps/dir/?api=1&origin=${enc(origin)}&destination=${enc(dest)}&travelmode=${mode}`;
}

export function googleSearchText(q: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${enc(q)}`;
}

/** 일반 웹 검색 (여객선 시간표처럼 지도에 없는 정보) */
export function webSearchText(q: string): string {
  return `https://www.google.com/search?q=${enc(q)}`;
}

/* ---------- 좌표 기반(세계 검색 결과) ---------- */
const fromParam = (o: LatLng & { q?: string }) => (o.q ? enc(o.q) : `${o.lat},${o.lng}`);

export function googleDirPlace(
  origin: LatLng & { q?: string },
  place: { name?: string; lat?: number; lon?: number },
  mode: "transit" | "driving" | "walking" = "transit"
): string {
  const dest =
    place.lat != null && place.lon != null ? `${place.lat},${place.lon}` : enc(place.name ?? "");
  return `https://www.google.com/maps/dir/?api=1&origin=${fromParam(origin)}&destination=${dest}&travelmode=${mode}`;
}

/** Google Flights — 출발·도착 공항 코드로 실시간 항공권 검색 */
export function googleFlights(fromCode: string, toCode: string, lang: string): string {
  const hl = LANG_HL[lang] ?? "en";
  return `https://www.google.com/travel/flights?q=${enc(`Flights from ${fromCode} to ${toCode}`)}&curr=KRW&hl=${hl}`;
}

/** Google Flights — 검색한 도시 이름으로 (공항 코드가 없을 때) */
export function googleFlightsToCity(city: string, lang: string): string {
  const hl = LANG_HL[lang] ?? "en";
  return `https://www.google.com/travel/flights?q=${enc(`Flights to ${city} from Seoul`)}&curr=KRW&hl=${hl}`;
}

/** 출발지에 맞는 한국 출발 공항 코드 */
export function departureAirport(originId?: string): "ICN" | "GMP" {
  return (originId ?? "") === "gmp" ? "GMP" : "ICN";
}

const LANG_HL: Record<string, string> = {
  ko: "ko", en: "en", ja: "ja", zh: "zh-CN", es: "es", fr: "fr",
  de: "de", pt: "pt-BR", vi: "vi", th: "th", id: "id", ru: "ru",
};

export function googlePlaceView(place: { name?: string; lat?: number; lon?: number }): string {
  if (place.lat != null && place.lon != null) {
    return `https://www.google.com/maps/search/?api=1&query=${place.lat},${place.lon}`;
  }
  return googleSearchText(place.name ?? "");
}

export function uberPlace(origin: LatLng, place: { name?: string; lat?: number; lon?: number }): string {
  if (place.lat != null && place.lon != null) {
    return `https://m.uber.com/ul/?action=setPickup&pickup[latitude]=${origin.lat}&pickup[longitude]=${origin.lng}&dropoff[latitude]=${place.lat}&dropoff[longitude]=${place.lon}&dropoff[nickname]=${enc(place.name ?? "")}`;
  }
  return `https://m.uber.com/ul/?action=setPickup&dropoff[formatted_address]=${enc(place.name ?? "")}`;
}

export function kakaoTPlace(place: { name?: string; lat?: number; lon?: number }): string {
  if (place.lat != null && place.lon != null) {
    return `kakaot://taxi?dest_lat=${place.lat}&dest_lng=${place.lon}&dest_name=${enc(place.name ?? "")}`;
  }
  return `kakaot://taxi?dest_name=${enc(place.name ?? "")}`;
}

/** 디디추싱 (중화권) */
export const DIDI_LINK = "https://www.didiglobal.com/";
export function grabHome(cc?: string): string {
  return GRAB_SITE[(cc ?? "").toLowerCase()] ?? "https://www.grab.com/sg/transport/";
}

export function uberText(dest: string): string {
  return `https://m.uber.com/ul/?action=setPickup&dropoff[formatted_address]=${enc(dest)}`;
}

export function otaSearchText(q: string) {
  return {
    agoda: `https://www.agoda.com/search?textToSearch=${enc(q)}`,
    booking: `https://www.booking.com/searchresults.html?ss=${enc(q)}&lang=ko`,
  };
}

export function googlePlace(lat: number, lng: number, name: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}&query_place_id=${enc(name)}`;
}

export function kakaoNav(dest: Destination): string {
  return `https://map.kakao.com/link/to/${enc(dest.name.en)},${dest.lat},${dest.lng}`;
}

export function kakaoNavScheme(dest: Destination): string {
  return `kakaonavi://navigate?name=${enc(dest.name.en)}&x=${dest.lng}&y=${dest.lat}`;
}

export function naverDrive(dest: Destination, origin: LatLng): string {
  return `https://map.naver.com/p/directions/${origin.lng},${origin.lat},${enc("출발")}/${dest.lng},${dest.lat},${enc(dest.name.ko)}/-/car`;
}

export function tmapRoute(dest: Destination): string {
  return `tmap://route?goalname=${enc(dest.name.en)}&goalx=${dest.lng}&goaly=${dest.lat}`;
}

export function kakaoT(dest: Destination): string {
  return `kakaot://taxi?dest_lat=${dest.lat}&dest_lng=${dest.lng}&dest_name=${enc(dest.name.en)}`;
}

/* ---------- 검색한 장소(좌표만 있는 임의 장소) ---------- */

export function kakaoNavPlace(place: { name?: string; lat?: number; lon?: number }): string {
  if (place.lat != null && place.lon != null) {
    return `https://map.kakao.com/link/to/${enc(place.name ?? "")},${place.lat},${place.lon}`;
  }
  return `https://map.kakao.com/?q=${enc(place.name ?? "")}`;
}

export function naverDrivePlace(
  origin: LatLng & { q?: string },
  place: { name?: string; lat?: number; lon?: number }
): string {
  if (place.lat != null && place.lon != null) {
    return `https://map.naver.com/p/directions/${origin.lng},${origin.lat},${enc("출발")}/${place.lon},${place.lat},${enc(
      place.name ?? "도착"
    )}/-/car`;
  }
  return `https://map.naver.com/p/search/${enc(place.name ?? "")}`;
}

export function tmapRoutePlace(place: { name?: string; lat?: number; lon?: number }): string {
  if (place.lat != null && place.lon != null) {
    return `tmap://route?goalname=${enc(place.name ?? "")}&goalx=${place.lon}&goaly=${place.lat}`;
  }
  return `tmap://search?searchKeyword=${enc(place.name ?? "")}`;
}

export function naverSearchPlace(place: { name?: string }): string {
  return `https://map.naver.com/p/search/${enc(place.name ?? "")}`;
}

export function kakaoSearchPlace(place: { name?: string }): string {
  return `https://map.kakao.com/?q=${enc(place.name ?? "")}`;
}

export function uber(dest: Destination, origin: LatLng): string {
  return `https://m.uber.com/ul/?action=setPickup&pickup[latitude]=${origin.lat}&pickup[longitude]=${origin.lng}&dropoff[latitude]=${dest.lat}&dropoff[longitude]=${dest.lng}&dropoff[nickname]=${enc(dest.name.en)}`;
}

/** Grab 운영 국가별 지역 사이트 (우버 미운영 지역) */
const GRAB_SITE: Record<string, string> = {
  th: "https://www.grab.com/th/en/transport/",
  vn: "https://www.grab.com/vn/en/transport/",
  id: "https://www.grab.com/id/en/transport/",
  sg: "https://www.grab.com/sg/transport/",
  my: "https://www.grab.com/my/en/transport/",
  ph: "https://www.grab.com/ph/en/transport/",
  kh: "https://www.grab.com/kh/en/transport/",
  mm: "https://www.grab.com/mm/en/transport/",
};

/** 동남아 등 Grab이 주력인 국가인지 */
export function isGrabCountry(country: string): boolean {
  return country in GRAB_SITE;
}

export function grabTransport(country: string): string {
  return GRAB_SITE[country] ?? "https://www.grab.com/sg/transport/";
}

export function otaLinks(dest: Destination, stay: Stay) {
  const q = `${dest.name.en} ${stay.name.en}`;
  return {
    yanolja: `https://www.yanolja.com/search/${enc(q)}`,
    yeogi: `https://www.goodchoice.kr/product/search?keyword=${enc(q)}`,
    agoda: `https://www.agoda.com/search?textToSearch=${enc(q)}`,
    booking: `https://www.booking.com/searchresults.html?ss=${enc(q)}&lang=ko`,
  };
}

export function foodLinks(dest: Destination, food: Food) {
  const q = `${dest.name.en} ${food.name.en}`;
  const qk = `${dest.name.ko} ${food.name.ko}`;
  return {
    naver: `https://map.naver.com/p/search/${enc(qk)}`,
    kakao: `https://map.kakao.com/?q=${enc(qk)}`,
    catchtable: `https://app.catchtable.co.kr/ct/search?keyword=${enc(qk)}`,
    google: `https://www.google.com/maps/search/?api=1&query=${enc(q)}`,
  };
}

export const ORIGINS: OriginPointBase[] = [
  {
    id: "suwon",
    label: {
      ko: "수원 인계동", en: "Suwon Ingye-dong", ja: "水原・仁溪洞", zh: "水原 仁溪洞",
      es: "Suwon Ingye-dong", fr: "Suwon Ingye-dong", de: "Suwon Ingye-dong", pt: "Suwon Ingye-dong",
      vi: "Suwon Ingye-dong", th: "ซูออน อินกเยดง", id: "Suwon Ingye-dong", ru: "Сувон Ингье-дон",
    },
    lat: 37.2635,
    lng: 127.0328,
  },
  {
    id: "seoul",
    label: {
      ko: "서울역", en: "Seoul Station", ja: "ソウル駅", zh: "首尔站",
      es: "Estación de Seúl", fr: "Gare de Séoul", de: "Seoul Station", pt: "Estação de Seul",
      vi: "Ga Seoul", th: "สถานีโซล", id: "Stasiun Seoul", ru: "Сеул-стэйшн",
    },
    lat: 37.5547,
    lng: 126.9707,
  },
  {
    id: "icn",
    label: {
      ko: "인천공항", en: "Incheon Airport", ja: "仁川空港", zh: "仁川机场",
      es: "Aeropuerto de Incheon", fr: "Aéroport d'Incheon", de: "Flughafen Incheon", pt: "Aeroporto de Incheon",
      vi: "Sân bay Incheon", th: "สนามบินอินชอน", id: "Bandara Incheon", ru: "Аэропорт Инчхон",
    },
    lat: 37.4602,
    lng: 126.4407,
  },
  {
    id: "gmp",
    label: {
      ko: "김포공항", en: "Gimpo Airport", ja: "金浦空港", zh: "金浦机场",
      es: "Aeropuerto de Gimpo", fr: "Aéroport de Gimpo", de: "Flughafen Gimpo", pt: "Aeroporto de Gimpo",
      vi: "Sân bay Gimpo", th: "สนามบินกิมโป", id: "Bandara Gimpo", ru: "Аэропорт Кимпхо",
    },
    lat: 37.5583,
    lng: 126.7906,
  },
];
