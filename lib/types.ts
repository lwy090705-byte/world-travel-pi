import type { Lang } from "./i18n";

export type L10n = Record<Lang, string>;
export type Bi = { ko: string; en: string };

export type CountryId =
  | "kr"
  | "jp"
  | "us"
  | "fr"
  | "gb"
  | "th"
  | "vn"
  | "au"
  | "ae"
  | "eg"
  | "br"
  | "id"
  | "ca"
  | "it"
  | "es"
  | "ar"
  | "pe"
  | "nz"
  | "za"
  | "tw"
  | "sg"
  | "cn";
export type CurrencyCode =
  | "KRW"
  | "JPY"
  | "USD"
  | "EUR"
  | "GBP"
  | "THB"
  | "VND"
  | "AUD"
  | "AED"
  | "EGP"
  | "BRL"
  | "IDR"
  | "CAD"
  | "ARS"
  | "PEN"
  | "NZD"
  | "ZAR"
  | "TWD"
  | "SGD"
  | "CNY"
  | "RUB";

/** 홈 화면 대륙 필터 */
export type Continent = "kr" | "asia" | "europe" | "na" | "sa" | "oceania" | "mea";

export type TagKey =
  | "oceanView"
  | "breakfast"
  | "pool"
  | "freeCancel"
  | "parking"
  | "hanok"
  | "garden"
  | "quiet"
  | "spa"
  | "cityView"
  | "station"
  | "beachfront"
  | "rooftop"
  | "onsen"
  | "kitchen"
  | "shuttle"
  | "family"
  | "newOpen";

export type CatKey =
  | "seafood"
  | "korean"
  | "cafe"
  | "dessert"
  | "street"
  | "sushi"
  | "ramen"
  | "bbq"
  | "thai"
  | "french"
  | "british"
  | "american"
  | "vietnamese"
  | "bakery"
  | "bar"
  | "noodle"
  | "soup"
  | "italian"
  | "chinese";

export type AreaKey =
  | "beach"
  | "lakeside"
  | "downtown"
  | "station"
  | "oldtown"
  | "riverside"
  | "market"
  | "temple"
  | "resort"
  | "airport"
  | "hanok"
  | "shopping"
  | "park"
  | "nightlife";

export type PrepItemKey =
  | "idCard"
  | "transitCard"
  | "powerbank"
  | "medicine"
  | "umbrella"
  | "charger"
  | "passport"
  | "adapter"
  | "visitJapanWeb"
  | "cash"
  | "esim"
  | "esta"
  | "insurance"
  | "tipCash"
  | "prescription"
  | "etias"
  | "eta"
  | "showerFilter"
  | "mosquito"
  | "grab"
  | "sunscreen"
  | "hat";

export type LegMode = "walk" | "bus" | "subway" | "train" | "flight" | "taxi";

export interface Leg {
  mode: LegMode;
  line?: Bi;
  color?: string;
  from: Bi;
  to: Bi;
  min: number;
  note?: Bi;
}

export interface Route {
  id: string;
  kind: "bus" | "subway" | "mixed" | "train" | "flight";
  badges: ("best" | "cheap" | "fewest")[];
  totalMin: number;
  fare: number;
  transfers: number;
  legs: Leg[];
}
export interface Stay {
  id: string;
  name: Bi;
  area: AreaKey;
  stars: number;
  rating: number;
  reviews: number;
  price: number;
  was?: number;
  tags: TagKey[];
  image: string;
  checkin?: string;
  checkout?: string;
  breakfast?: string;
}

export interface Food {
  id: string;
  name: Bi;
  cat: CatKey;
  area: AreaKey;
  menu: Bi;
  menuPrice: number;
  perMin: number;
  perMax: number;
  rating: number;
  reviews: number;
  walkMin: number;
  waitMin?: number;
  image: string;
}

export interface Airport {
  code: string;
  name: Bi;
  lat: number;
  lng: number;
  distKm: number;
  min: number;
  taxiFare: number;
}

export interface TripType {
  key: "dayTrip" | "oneNight" | "twoNights";
}

export interface Destination {
  id: string;
  /** 검색 별칭 (예: 발리섬, NYC) — 12개국어 이름과 함께 검색에 쓴다 */
  aliases?: string[];
  country: CountryId;
  kind: "domestic" | "overseas";
  continent: Continent;
  lat: number;
  lng: number;
  currency: CurrencyCode;
  image: string;
  name: L10n;
  tagline: L10n;
  trip: TripType["key"];
  transitMin: number;
  transitFare: number;
  driveKm: number;
  driveMin: number;
  toll: number;
  fuelPerL: number;
  taxiBase: number;
  taxiPerKm: number;
  flightMin?: number;
  airport?: Airport;
  prep: PrepItemKey[];
  stays: Stay[];
  foods: Food[];
  routes: Route[];
  piSpots: Bi[];
}

export type { Lang };
