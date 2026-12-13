import type { Bi, CountryId, Destination, L10n } from "../types";
import { EXTRA_DESTS } from "./extra";
import { GLOBAL_DESTS } from "./global";
import { STAYS } from "./stays";
import { FOODS } from "./foods";
import { ROUTES } from "./routes";

const PREP = {
  kr: ["idCard", "transitCard", "powerbank", "medicine", "umbrella", "charger"],
  jp: ["passport", "adapter", "visitJapanWeb", "cash", "esim", "medicine"],
  us: ["passport", "esta", "adapter", "insurance", "tipCash", "prescription"],
  fr: ["passport", "adapter", "insurance", "cash", "esim", "etias"],
  gb: ["passport", "adapter", "eta", "insurance", "cash", "esim"],
  th: ["passport", "adapter", "showerFilter", "mosquito", "grab", "cash"],
  vn: ["passport", "adapter", "mosquito", "grab", "cash", "esim"],
  au: ["passport", "adapter", "insurance", "esim", "sunscreen", "hat"],
  ae: ["passport", "adapter", "insurance", "esim", "cash", "sunscreen"],
  eg: ["passport", "adapter", "insurance", "cash", "sunscreen", "medicine"],
  br: ["passport", "adapter", "insurance", "esim", "mosquito", "cash"],
  id: ["passport", "adapter", "mosquito", "grab", "cash", "esim"],
} as const;

/** 국가별 준비물 목록 (세계 검색 결과의 기본 체크리스트에도 쓴다) */
export const PREP_BY_COUNTRY: Record<string, string[]> = PREP as unknown as Record<string, string[]>;

const n = (
  ko: string,
  en: string,
  ja: string,
  zh: string,
  es: string,
  fr: string,
  de: string,
  pt: string,
  vi: string,
  th: string,
  id: string,
  ru: string
): L10n => ({ ko, en, ja, zh, es, fr, de, pt, vi, th, id, ru });

type CoreDest = Omit<Destination, "kind" | "continent" | "currency" | "prep" | "stays" | "foods" | "routes"> & {
  country: CountryId;
};

const CORE: CoreDest[] = [
  {
    id: "gangneung",
    country: "kr",
    lat: 37.8055,
    lng: 128.908,
    image: "/images/dest-gangneung.webp",
    trip: "dayTrip",
    transitMin: 132,
    transitFare: 28400,
    driveKm: 210,
    driveMin: 150,
    toll: 9000,
    fuelPerL: 1650,
    taxiBase: 4800,
    taxiPerKm: 1000,
    piSpots: [
      { ko: "경포해변", en: "Gyeongpo Beach" },
      { ko: "초당순두부마을", en: "Chodang Sundubu Village" },
      { ko: "안목 커피거리", en: "Anmok Coffee Street" },
    ],
    name: n("강릉", "Gangneung", "江陵", "江陵", "Gangneung", "Gangneung", "Gangneung", "Gangneung", "Gangneung", "คังนึง", "Gangneung", "Каннын"),
    tagline: n(
      "경포해변과 커피거리, 당일치기로 딱",
      "Gyeongpo beach and coffee streets — perfect for a day trip",
      "鏡浦ビーチとカフェ通り、日帰りに最適",
      "镜浦海滩与咖啡街，一日游刚刚好",
      "Playa Gyeongpo y calles de café, ideal para un día",
      "Plage de Gyeongpo et rues des cafés, parfait pour une journée",
      "Gyeongpo-Strand und Kaffeestraßen – ideal für einen Tagesausflug",
      "Praia de Gyeongpo e ruas de café, ideal para um dia",
      "Biển Gyeongpo và phố cà phê, hợp cho chuyến đi trong ngày",
      "หาดคยองโพและถนนคาเฟ่ เหมาะไปเช้าเย็นกลับ",
      "Pantai Gyeongpo dan jalan kafe, pas untuk sehari",
      "Пляж Кёнпхо и кофейные улицы — идеально на день"
    ),
  },
  {
    id: "busan",
    country: "kr",
    lat: 35.1587,
    lng: 129.1604,
    image: "/images/dest-busan.webp",
    trip: "oneNight",
    transitMin: 225,
    transitFare: 44800,
    driveKm: 363,
    driveMin: 260,
    toll: 18000,
    fuelPerL: 1650,
    taxiBase: 4800,
    taxiPerKm: 1000,
    piSpots: [
      { ko: "해운대해변", en: "Haeundae Beach" },
      { ko: "감천문화마을", en: "Gamcheon Culture Village" },
      { ko: "광안리 야경", en: "Gwangan Bridge Night View" },
    ],
    name: n("부산", "Busan", "釜山", "釜山", "Busan", "Busan", "Busan", "Busan", "Busan", "ปูซาน", "Busan", "Пусан"),
    tagline: n(
      "해운대 바다와 야경, 먹거리 가득한 항구 도시",
      "Haeundae beaches, night views and a port city full of food",
      "海雲台の海と夜景、食が豊かな港町",
      "海云台的海与夜景，美食满满的海港城市",
      "Playas de Haeundae, vistas nocturnas y una ciudad portuaria llena de sabor",
      "Plages de Haeundae, vues nocturnes et ville portuaire gourmande",
      "Haeundae-Strände, Nachtblick und eine Hafenstadt voller Essen",
      "Praias de Haeundae, vista noturna e uma cidade portuária cheia de comida",
      "Biển Haeundae, cảnh đêm và thành phố cảng đầy ắp món ngon",
      "หาดแฮอุนแด วิวกลางคืน และเมืองท่าเต็มไปด้วยอาหาร",
      "Pantai Haeundae, pemandangan malam, dan kota pelabuhan penuh kuliner",
      "Пляжи Хэундэ, ночные виды и портовый город с вкусной едой"
    ),
  },
  {
    id: "jeju",
    country: "kr",
    lat: 33.4588,
    lng: 126.9425,
    image: "/images/dest-jeju.webp",
    trip: "twoNights",
    transitMin: 195,
    transitFare: 72000,
    driveKm: 0,
    driveMin: 0,
    toll: 0,
    fuelPerL: 1650,
    taxiBase: 4800,
    taxiPerKm: 1000,
    piSpots: [
      { ko: "성산일출봉", en: "Seongsan Ilchulbong" },
      { ko: "협재해변", en: "Hyeopjae Beach" },
      { ko: "동문시장", en: "Dongmun Market" },
    ],
    name: n("제주", "Jeju", "済州", "济州", "Jeju", "Jeju", "Jeju", "Jeju", "Jeju", "เชจู", "Jeju", "Чеджу"),
    tagline: n(
      "성산일출봉과 오름, 바다를 품은 섬",
      "Seongsan sunrise peak, green oreum hills and an island wrapped in sea",
      "城山日出峰とオルム、海に抱かれた島",
      "城山日出峰与火山丘，被大海环抱的岛",
      "Pico Seongsan, colinas oreum y una isla rodeada de mar",
      "Pic Seongsan, collines oreum et une île entourée de mer",
      "Seongsan-Gipfel, Oreum-Hügel und eine Insel im Meer",
      "Pico Seongsan, colinas oreum e uma ilha cercada de mar",
      "Đỉnh Seongsan, đồi oreum và hòn đảo giữa biển",
      "ยอดเขาซองซาน เนินออรัม และเกาะกลางทะเล",
      "Puncak Seongsan, bukit oreum, dan pulau dikelilingi laut",
      "Пик Сонсан, холмы орём и остров в море"
    ),
  },
  {
    id: "gyeongju",
    country: "kr",
    lat: 35.834,
    lng: 129.212,
    image: "/images/dest-gyeongju.webp",
    trip: "oneNight",
    transitMin: 215,
    transitFare: 42600,
    driveKm: 330,
    driveMin: 210,
    toll: 15000,
    fuelPerL: 1650,
    taxiBase: 4800,
    taxiPerKm: 1000,
    piSpots: [
      { ko: "불국사", en: "Bulguksa Temple" },
      { ko: "황리단길", en: "Hwangnidan-gil" },
      { ko: "첨성대", en: "Cheomseongdae" },
    ],
    name: n("경주", "Gyeongju", "慶州", "庆州", "Gyeongju", "Gyeongju", "Gyeongju", "Gyeongju", "Gyeongju", "คยองจู", "Gyeongju", "Кёнджу"),
    tagline: n(
      "천년 고도, 불국사와 황리단길의 밤",
      "A thousand-year capital: Bulguksa and Hwangnidan-gil evenings",
      "千年の古都、仏国寺とファンリダンギルの夜",
      "千年古都，佛国寺与皇理团路的夜晚",
      "Mil años de historia: Bulguksa y las noches de Hwangnidan-gil",
      "Mille ans d'histoire : Bulguksa et les soirées de Hwangnidan-gil",
      "Tausend Jahre Geschichte: Bulguksa und Abende in Hwangnidan-gil",
      "Mil anos de história: Bulguksa e as noites de Hwangnidan-gil",
      "Cố đô nghìn năm: Bulguksa và đêm Hwangnidan-gil",
      "เมืองหลวงพันปี พระพุทธศาสนาและยามค่ำที่ฮวังนิดันกิล",
      "Ibu kota seribu tahun: Bulguksa dan malam Hwangnidan-gil",
      "Тысячелетняя столица: Пульгукса и вечера на Хванридангиль"
    ),
  },
  {
    id: "tokyo",
    country: "jp",
    lat: 35.6812,
    lng: 139.7671,
    image: "/images/dest-tokyo.webp",
    trip: "twoNights",
    transitMin: 355,
    transitFare: 338000,
    driveKm: 70,
    driveMin: 75,
    toll: 1800,
    fuelPerL: 175,
    taxiBase: 500,
    taxiPerKm: 330,
    flightMin: 145,
    airport: { code: "NRT", name: { ko: "나리타공항", en: "Narita Airport" }, lat: 35.772, lng: 140.3929, distKm: 70, min: 75, taxiFare: 22000 },
    piSpots: [
      { ko: "도쿄타워", en: "Tokyo Tower" },
      { ko: "시부야 스카이", en: "Shibuya Sky" },
      { ko: "아사쿠사", en: "Asakusa" },
    ],
    name: n("도쿄", "Tokyo", "東京", "东京", "Tokio", "Tokyo", "Tokio", "Tóquio", "Tokyo", "โตเกียว", "Tokyo", "Токио"),
    tagline: n(
      "도쿄타워 야경과 골목 라멘, 2시간 25분",
      "Tokyo Tower lights, alley ramen — 2h 25m away",
      "東京タワーの夜景と路地ラーメン、2時間25分",
      "东京塔夜景与巷弄拉面，2小时25分",
      "Luces de la Torre de Tokio y ramen callejero, a 2 h 25 min",
      "Les lumières de Tokyo Tower et le ramen des ruelles, à 2 h 25",
      "Tokyo-Tower bei Nacht und Ramen in Gassen – 2 Std. 25 Min.",
      "Luzes da Tokyo Tower e ramen de rua, a 2h25",
      "Đèn Tokyo Tower và ramen trong ngõ, chỉ 2 giờ 25 phút",
      "แสงโตเกียวทาวเวอร์และราเมงในซอย ห่าง 2 ชม. 25 น.",
      "Lampu Tokyo Tower dan ramen gang, 2 jam 25 menit",
      "Огни Токийской башни и рамен в переулках — 2 ч 25 мин"
    ),
  },
  {
    id: "osaka",
    country: "jp",
    lat: 34.6687,
    lng: 135.5013,
    image: "/images/dest-osaka.webp",
    trip: "twoNights",
    transitMin: 320,
    transitFare: 318000,
    driveKm: 50,
    driveMin: 55,
    toll: 1200,
    fuelPerL: 175,
    taxiBase: 500,
    taxiPerKm: 330,
    flightMin: 105,
    airport: { code: "KIX", name: { ko: "간사이공항", en: "Kansai Airport" }, lat: 34.432, lng: 135.2304, distKm: 50, min: 55, taxiFare: 15000 },
    piSpots: [
      { ko: "도톤보리", en: "Dotonbori" },
      { ko: "오사카성", en: "Osaka Castle" },
      { ko: "신세카이", en: "Shinsekai" },
    ],
    name: n("오사카", "Osaka", "大阪", "大阪", "Osaka", "Osaka", "Osaka", "Osaka", "Osaka", "โอซาก้า", "Osaka", "Осака"),
    tagline: n(
      "도톤보리 네온과 타코야키, 미식의 도시",
      "Dotonbori neon, takoyaki and the city that eats",
      "道頓堀のネオンとたこ焼き、食い倒れの街",
      "道顿堀霓虹与章鱼烧，美食之城",
      "Neón de Dotonbori, takoyaki y la ciudad que come",
      "Néons de Dotonbori, takoyaki et la ville qui mange",
      "Dotonbori-Neon, Takoyaki und die Stadt, die isst",
      "Neon de Dotonbori, takoyaki e a cidade que come",
      "Đèn neon Dotonbori, takoyaki và thành phố ăn uống",
      "นีออนโดทงโบริ ทาโกยากิ และเมืองแห่งการกิน",
      "Neon Dotonbori, takoyaki, dan kota yang suka makan",
      "Неон Дотонбори, такояки и город, который ест"
    ),
  },
  {
    id: "bangkok",
    country: "th",
    lat: 13.7563,
    lng: 100.5018,
    image: "/images/dest-bangkok.webp",
    trip: "twoNights",
    transitMin: 580,
    transitFare: 412000,
    driveKm: 30,
    driveMin: 40,
    toll: 0,
    fuelPerL: 38,
    taxiBase: 35,
    taxiPerKm: 12,
    flightMin: 350,
    airport: { code: "BKK", name: { ko: "수완나품공항", en: "Suvarnabhumi" }, lat: 13.69, lng: 100.7501, distKm: 30, min: 40, taxiFare: 400 },
    piSpots: [
      { ko: "왓아룬", en: "Wat Arun" },
      { ko: "카오산로드", en: "Khao San Road" },
      { ko: "짜뚜짝 시장", en: "Chatuchak Market" },
    ],
    name: n("방콕", "Bangkok", "バンコク", "曼谷", "Bangkok", "Bangkok", "Bangkok", "Banguecoque", "Băng Cốc", "กรุงเทพ", "Bangkok", "Бангкок"),
    tagline: n(
      "왓아룬의 황금빛과 카오산의 밤",
      "Golden Wat Arun and the nights of Khao San",
      "ワット・アルンの黄金とカオサンの夜",
      "郑王庙的金色与考山路的夜",
      "El dorado de Wat Arun y las noches de Khao San",
      "L'or de Wat Arun et les nuits de Khao San",
      "Goldener Wat Arun und die Nächte der Khao San",
      "O dourado de Wat Arun e as noites de Khao San",
      "Wat Arun ánh vàng và đêm Khao San",
      "วัดอรุณสีทองและค่ำคืนถนนข้าวสาร",
      "Wat Arun keemasan dan malam Khao San",
      "Золотой Ват Арун и ночи Каосан-роуд"
    ),
  },
  {
    id: "paris",
    country: "fr",
    lat: 48.8584,
    lng: 2.2945,
    image: "/images/dest-paris.webp",
    trip: "twoNights",
    transitMin: 1010,
    transitFare: 1120000,
    driveKm: 32,
    driveMin: 45,
    toll: 0,
    fuelPerL: 1.85,
    taxiBase: 3.5,
    taxiPerKm: 2,
    flightMin: 760,
    airport: { code: "CDG", name: { ko: "샤를드골공항", en: "CDG Airport" }, lat: 49.0097, lng: 2.5479, distKm: 32, min: 45, taxiFare: 55 },
    piSpots: [
      { ko: "에펠탑", en: "Eiffel Tower" },
      { ko: "루브르 박물관", en: "Louvre Museum" },
      { ko: "몽마르트르", en: "Montmartre" },
    ],
    name: n("파리", "Paris", "パリ", "巴黎", "París", "Paris", "Paris", "Paris", "Paris", "ปารีส", "Paris", "Париж"),
    tagline: n(
      "에펠탑 석양과 마레의 골목 카페",
      "Eiffel Tower sunsets and Marais corner cafés",
      "エッフェル塔の夕日とマレの街角カフェ",
      "埃菲尔铁塔夕阳与玛黑区街角咖啡馆",
      "Atardeceres en la Torre Eiffel y cafés del Marais",
      "Couchers de soleil sur la Tour Eiffel et cafés du Marais",
      "Sonnenuntergänge am Eiffelturm und Cafés im Marais",
      "Pôr do sol na Torre Eiffel e cafés do Marais",
      "Hoàng hôn tháp Eiffel và quán cà phê Marais",
      "พระอาทิตย์ตกที่หอไอเฟลและคาเฟ่ย่านมาเร",
      "Matahari terbenam Eiffel dan kafe Marais",
      "Закаты у Эйфелевой башни и кафе Марэ"
    ),
  },
  {
    id: "london",
    country: "gb",
    lat: 51.5055,
    lng: -0.0754,
    image: "/images/dest-london.webp",
    trip: "twoNights",
    transitMin: 1090,
    transitFare: 1180000,
    driveKm: 25,
    driveMin: 50,
    toll: 0,
    fuelPerL: 1.55,
    taxiBase: 3.8,
    taxiPerKm: 2.6,
    flightMin: 840,
    airport: { code: "LHR", name: { ko: "히스로공항", en: "Heathrow" }, lat: 51.47, lng: -0.4543, distKm: 25, min: 50, taxiFare: 70 },
    piSpots: [
      { ko: "타워브리지", en: "Tower Bridge" },
      { ko: "대영박물관", en: "British Museum" },
      { ko: "코벤트가든", en: "Covent Garden" },
    ],
    name: n("런던", "London", "ロンドン", "伦敦", "Londres", "Londres", "London", "Londres", "Luân Đôn", "ลอนดอน", "London", "Лондон"),
    tagline: n(
      "타워브리지와 템스강, 애프터눈티의 도시",
      "Tower Bridge, the Thames and afternoon tea",
      "タワーブリッジとテムズ川、アフタヌーンティーの街",
      "塔桥与泰晤士河，下午茶之城",
      "Tower Bridge, el Támesis y el té de la tarde",
      "Tower Bridge, la Tamise et l'heure du thé",
      "Tower Bridge, Themse und Afternoon Tea",
      "Tower Bridge, o Tâmisa e o chá da tarde",
      "Cầu Tower, sông Thames và trà chiều",
      "สะพานทาวเวอร์ แม่น้ำเทมส์ และน้ำชาตอนบ่าย",
      "Tower Bridge, Sungai Thames, dan teh sore",
      "Тауэрский мост, Темза и послеобеденный чай"
    ),
  },
  {
    id: "newyork",
    country: "us",
    lat: 40.758,
    lng: -73.9855,
    image: "/images/dest-newyork.webp",
    trip: "twoNights",
    transitMin: 1120,
    transitFare: 1320000,
    driveKm: 26,
    driveMin: 55,
    toll: 0,
    fuelPerL: 1.05,
    taxiBase: 3.5,
    taxiPerKm: 2.2,
    flightMin: 870,
    airport: { code: "JFK", name: { ko: "JFK공항", en: "JFK Airport" }, lat: 40.6413, lng: -73.7781, distKm: 26, min: 55, taxiFare: 70 },
    piSpots: [
      { ko: "타임스스퀘어", en: "Times Square" },
      { ko: "센트럴파크", en: "Central Park" },
      { ko: "브루클린 브리지", en: "Brooklyn Bridge" },
    ],
    name: n("뉴욕", "New York", "ニューヨーク", "纽约", "Nueva York", "New York", "New York", "Nova York", "New York", "นิวยอร์ก", "New York", "Нью-Йорк"),
    tagline: n(
      "맨해튼 스카이라인과 브루클린의 밤",
      "Manhattan skyline and Brooklyn nights",
      "マンハッタンのスカイラインとブルックリンの夜",
      "曼哈顿天际线与布鲁克林的夜",
      "El skyline de Manhattan y las noches de Brooklyn",
      "La skyline de Manhattan et les nuits de Brooklyn",
      "Manhattan-Skyline und Nächte in Brooklyn",
      "Skyline de Manhattan e noites do Brooklyn",
      "Đường chân trời Manhattan và đêm Brooklyn",
      "เส้นขอบฟ้าแมนแฮตตันและค่ำคืนบรูคลิน",
      "Skyline Manhattan dan malam Brooklyn",
      "Скайлайн Манхэттена и ночи Бруклина"
    ),
  },
  {
    id: "danang",
    country: "vn",
    lat: 16.0544,
    lng: 108.2022,
    image: "/images/dest-danang.webp",
    trip: "twoNights",
    transitMin: 480,
    transitFare: 398000,
    driveKm: 5,
    driveMin: 15,
    toll: 0,
    fuelPerL: 23000,
    taxiBase: 12000,
    taxiPerKm: 15000,
    flightMin: 290,
    airport: { code: "DAD", name: { ko: "다낭공항", en: "Da Nang Airport" }, lat: 16.0439, lng: 108.1994, distKm: 5, min: 15, taxiFare: 120000 },
    piSpots: [
      { ko: "미케비치", en: "My Khe Beach" },
      { ko: "용다리", en: "Dragon Bridge" },
      { ko: "바나힐", en: "Ba Na Hills" },
    ],
    name: n("다낭", "Da Nang", "ダナン", "岘港", "Da Nang", "Da Nang", "Da Nang", "Da Nang", "Đà Nẵng", "ดานัง", "Da Nang", "Дананг"),
    tagline: n(
      "미케비치와 용다리, 베트남의 휴양지",
      "My Khe beach, Dragon Bridge and Vietnam's easy escape",
      "ミーケービーチとドラゴン橋、ベトナムのリゾート",
      "美溪海滩与龙桥，越南度假胜地",
      "Playa My Khe, Puente del Dragón y el descanso fácil de Vietnam",
      "Plage My Khe, pont du Dragon et l'escapade vietnamienne",
      "My-Khe-Strand, Drachenbrücke und Vietnams leichte Auszeit",
      "Praia My Khe, Ponte do Dragão e o refúgio fácil do Vietnã",
      "Biển Mỹ Khê, Cầu Rồng và kỳ nghỉ dễ chịu của Việt Nam",
      "หาดหมีเค สะพานมังกร และที่พักผ่อนของเวียดนาม",
      "Pantai My Khe, Jembatan Naga, dan liburan mudah Vietnam",
      "Пляж Микхе, Мост Дракона и лёгкий отдых во Вьетнаме"
    ),
  },
];

const CURRENCY: Record<string, Destination["currency"]> = {
  kr: "KRW",
  jp: "JPY",
  us: "USD",
  fr: "EUR",
  gb: "GBP",
  th: "THB",
  vn: "VND",
};

const CONTINENT: Record<string, Destination["continent"]> = {
  kr: "kr",
  ca: "na",
  it: "europe",
  es: "europe",
  ar: "sa",
  pe: "sa",
  nz: "oceania",
  za: "mea",
  id: "asia",
  tw: "asia",
  sg: "asia",
  cn: "asia",
  jp: "asia",
  th: "asia",
  vn: "asia",
  fr: "europe",
  gb: "europe",
  us: "na",
  au: "oceania",
  ae: "mea",
  eg: "mea",
  br: "sa",
};

const RAW_DESTS: Destination[] = [
  ...CORE.map((d) => ({
    ...d,
    kind: (d.country === "kr" ? "domestic" : "overseas") as Destination["kind"],
    continent: CONTINENT[d.country],
    currency: CURRENCY[d.country],
    prep: [...((PREP as unknown as Record<string, Destination["prep"]>)[d.country] ?? [])],
    stays: STAYS[d.id],
    foods: FOODS[d.id],
    routes: ROUTES[d.id],
  })),
  ...EXTRA_DESTS,
  ...GLOBAL_DESTS,
];

/* 기존 프리셋 검색 별칭 (12개국어 이름에 더해 함께 검색) */
const ALIASES: Record<string, string[]> = {
  tokyo: ["동경", "tokyo city"],
  osaka: ["오사카시"],
  bangkok: ["방콕시", "bkk"],
  paris: ["빠리", "paris city"],
  london: ["런던시", "ldn"],
  newyork: ["뉴욕시", "nyc", "new york city", "맨해튼"],
  danang: ["다낭시", "da nang"],
  sydney: ["시드니시"],
  dubai: ["두바이시"],
  cairo: ["카이로시"],
  rio: ["리우데자네이루", "리우"],
  saopaulo: ["상파울루", "상파울로", "sao paulo"],
  goldcoast: ["골드코스트시"],
};

export const DESTINATIONS: Destination[] = RAW_DESTS.map((d) => ({
  ...d,
  aliases: d.aliases ?? ALIASES[d.id],
}));

export const DEST_BY_ID: Record<string, Destination> = Object.fromEntries(
  DESTINATIONS.map((d) => [d.id, d])
);

export const DOMESTIC = DESTINATIONS.filter((d) => d.kind === "domestic");
export const OVERSEAS = DESTINATIONS.filter((d) => d.kind === "overseas");

export function getDest(id: string | null | undefined): Destination {
  return (id && DEST_BY_ID[id]) || DEST_BY_ID.gangneung;
}

const normQ = (s: string) => s.trim().toLowerCase().replace(/\s+/g, "");

/** 여행지 검색 대상 문자열 — 12개국어 이름 + id + 별칭 (UI 언어와 무관하게 모두 비교) */
export function destSearchNames(d: Destination): string[] {
  return [
    ...Object.values(d.name),
    ...(d.aliases ?? []),
    d.id,
  ].map(normQ);
}

/** 검색어와 맞는 여행지 목록 */
export function matchDests(q: string): Destination[] {
  const s = normQ(q);
  if (!s) return [];
  return DESTINATIONS.filter((d) => destSearchNames(d).some((n) => n.includes(s)));
}

/** 검색어가 여행지 이름(12개국어·별칭)과 정확히 같은지 */
export function exactDest(q: string): Destination | undefined {
  const s = normQ(q);
  if (!s) return undefined;
  return DESTINATIONS.find((d) => destSearchNames(d).includes(s));
}
