import type { Destination, Food, Stay } from "./types";

export interface LatLng {
  lat: number;
  lng: number;
}

const enc = encodeURIComponent;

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

export function uber(dest: Destination, origin: LatLng): string {
  return `https://m.uber.com/ul/?action=setPickup&pickup[latitude]=${origin.lat}&pickup[longitude]=${origin.lng}&dropoff[latitude]=${dest.lat}&dropoff[longitude]=${dest.lng}&dropoff[nickname]=${enc(dest.name.en)}`;
}

export function grab(): string {
  return "https://www.grab.com/th/en/";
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

export const ORIGINS = [
  { id: "suwon", label: { ko: "수원 인계동", en: "Suwon Ingye-dong" }, lat: 37.2635, lng: 127.0328 },
  { id: "seoul", label: { ko: "서울역", en: "Seoul Station" }, lat: 37.5547, lng: 126.9707 },
  { id: "icn", label: { ko: "인천공항", en: "Incheon Airport" }, lat: 37.4602, lng: 126.4407 },
  { id: "gmp", label: { ko: "김포공항", en: "Gimpo Airport" }, lat: 37.5583, lng: 126.7906 },
];
