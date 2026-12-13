import type { Food } from "../types";

export const FOODS: Record<string, Food[]> = {
  gangneung: [
    { id: "g1", name: { ko: "경포 물회", en: "Gyeongpo Mulhoe" }, cat: "seafood", area: "beach", menu: { ko: "물회", en: "Mulhoe (cold raw fish soup)" }, menuPrice: 15000, perMin: 15000, perMax: 20000, rating: 4.8, reviews: 2341, walkMin: 2, waitMin: 20, image: "/images/food-gangneung-1.webp" },
    { id: "g2", name: { ko: "초당할머니순두부", en: "Chodang Grandma Sundubu" }, cat: "korean", area: "oldtown", menu: { ko: "짬뽕순두부", en: "Spicy sundubu" }, menuPrice: 10000, perMin: 10000, perMax: 14000, rating: 4.6, reviews: 3412, walkMin: 7, image: "/images/food-gangneung-2.webp" },
    { id: "g3", name: { ko: "감자옹심이집", en: "Gamja Ongsimi" }, cat: "korean", area: "lakeside", menu: { ko: "감자옹심이", en: "Potato ongsimi" }, menuPrice: 10000, perMin: 10000, perMax: 13000, rating: 4.7, reviews: 1208, walkMin: 6, image: "/images/food-gangneung-3.webp" },
    { id: "g4", name: { ko: "경포 커피거리", en: "Gyeongpo Coffee Street" }, cat: "cafe", area: "lakeside", menu: { ko: "바닐라라떼", en: "Vanilla latte" }, menuPrice: 6500, perMin: 8000, perMax: 12000, rating: 4.5, reviews: 986, walkMin: 4, image: "/images/food-gangneung-4.webp" },
  ],
  busan: [
    { id: "b1", name: { ko: "밀양돼지국밥", en: "Miryang Dwaeji Gukbap" }, cat: "korean", area: "downtown", menu: { ko: "돼지국밥", en: "Pork soup with rice" }, menuPrice: 10000, perMin: 10000, perMax: 13000, rating: 4.7, reviews: 3120, walkMin: 5, image: "/images/food-busan-1.webp" },
    { id: "b2", name: { ko: "초량밀면", en: "Choryang Milmyeon" }, cat: "noodle", area: "station", menu: { ko: "밀면", en: "Milmyeon (cold wheat noodles)" }, menuPrice: 8000, perMin: 8000, perMax: 12000, rating: 4.6, reviews: 2870, walkMin: 3, image: "/images/food-busan-2.webp" },
    { id: "b3", name: { ko: "해운대 어묵", en: "Haeundae Eomuk" }, cat: "street", area: "beach", menu: { ko: "모둠 어묵", en: "Fish cake skewers" }, menuPrice: 3000, perMin: 3000, perMax: 6000, rating: 4.4, reviews: 1540, walkMin: 2, image: "/images/food-busan-3.webp" },
    { id: "b4", name: { ko: "해운대 씨앗호떡", en: "Haeundae Ssiat Hotteok" }, cat: "street", area: "market", menu: { ko: "씨앗호떡", en: "Seed hotteok" }, menuPrice: 2000, perMin: 2000, perMax: 4000, rating: 4.5, reviews: 4200, walkMin: 4, waitMin: 10, image: "/images/food-busan-4.webp" },
  ],
  jeju: [
    { id: "j1", name: { ko: "흑돼지 거리", en: "Heukdwaeji Street" }, cat: "bbq", area: "downtown", menu: { ko: "흑돼지구이", en: "Grilled black pork" }, menuPrice: 18000, perMin: 18000, perMax: 25000, rating: 4.7, reviews: 5230, walkMin: 6, waitMin: 25, image: "/images/food-jeju-1.webp" },
    { id: "j2", name: { ko: "자매국수", en: "Jamae Guksu" }, cat: "noodle", area: "downtown", menu: { ko: "고기국수", en: "Pork noodle soup" }, menuPrice: 9000, perMin: 9000, perMax: 12000, rating: 4.8, reviews: 3110, walkMin: 5, image: "/images/food-jeju-2.webp" },
    { id: "j3", name: { ko: "성산 해물뚝배기", en: "Seongsan Haemul Ttukbaegi" }, cat: "seafood", area: "beach", menu: { ko: "해물뚝배기", en: "Seafood hot pot" }, menuPrice: 12000, perMin: 12000, perMax: 17000, rating: 4.6, reviews: 1780, walkMin: 4, image: "/images/food-jeju-3.webp" },
    { id: "j4", name: { ko: "감귤 카페", en: "Gamgyul Cafe" }, cat: "cafe", area: "resort", menu: { ko: "감귤 주스", en: "Tangerine juice" }, menuPrice: 6000, perMin: 6000, perMax: 10000, rating: 4.5, reviews: 920, walkMin: 3, image: "/images/food-jeju-4.webp" },
  ],
  gyeongju: [
    { id: "gy1", name: { ko: "황남빵", en: "Hwangnam Bread" }, cat: "bakery", area: "downtown", menu: { ko: "황남빵", en: "Hwangnam bread" }, menuPrice: 2500, perMin: 2500, perMax: 6000, rating: 4.6, reviews: 4820, walkMin: 2, image: "/images/food-gyeongju-1.webp" },
    { id: "gy2", name: { ko: "경주 한정식", en: "Gyeongju Hanjeongsik" }, cat: "korean", area: "temple", menu: { ko: "한정식", en: "Korean set meal" }, menuPrice: 35000, perMin: 35000, perMax: 55000, rating: 4.7, reviews: 1320, walkMin: 8, waitMin: 15, image: "/images/food-gyeongju-2.webp" },
    { id: "gy3", name: { ko: "황리단 쌈밥", en: "Hwangridan Ssambap" }, cat: "korean", area: "hanok", menu: { ko: "쌈밥", en: "Lettuce wrap set" }, menuPrice: 15000, perMin: 15000, perMax: 20000, rating: 4.5, reviews: 2100, walkMin: 3, image: "/images/food-gyeongju-3.webp" },
    { id: "gy4", name: { ko: "황리단 찻집", en: "Hwangridan Tea House" }, cat: "cafe", area: "hanok", menu: { ko: "말차라떼", en: "Matcha latte" }, menuPrice: 8000, perMin: 8000, perMax: 12000, rating: 4.6, reviews: 860, walkMin: 5, image: "/images/food-gyeongju-4.webp" },
  ],
  tokyo: [
    { id: "t1", name: { ko: "스시 스탠드 신주쿠", en: "Sushi Stand Shinjuku" }, cat: "sushi", area: "station", menu: { ko: "오마카세 스시", en: "Sushi set" }, menuPrice: 3500, perMin: 3500, perMax: 5500, rating: 4.7, reviews: 2140, walkMin: 3, waitMin: 20, image: "/images/food-tokyo-1.webp" },
    { id: "t2", name: { ko: "신주쿠 라멘 요코초", en: "Shinjuku Ramen Yokocho" }, cat: "ramen", area: "nightlife", menu: { ko: "돈코츠 라멘", en: "Tonkotsu ramen" }, menuPrice: 1200, perMin: 1200, perMax: 1800, rating: 4.6, reviews: 3890, walkMin: 4, waitMin: 10, image: "/images/food-tokyo-2.webp" },
    { id: "t3", name: { ko: "몬자 스트리트", en: "Monja Street" }, cat: "korean", area: "oldtown", menu: { ko: "몬자야키", en: "Monjayaki" }, menuPrice: 1500, perMin: 1500, perMax: 2500, rating: 4.4, reviews: 1760, walkMin: 6, image: "/images/food-tokyo-3.webp" },
    { id: "t4", name: { ko: "말차 스탠드 긴자", en: "Matcha Stand Ginza" }, cat: "cafe", area: "shopping", menu: { ko: "말차라떼", en: "Matcha latte" }, menuPrice: 900, perMin: 900, perMax: 1500, rating: 4.5, reviews: 1240, walkMin: 2, image: "/images/food-tokyo-4.webp" },
  ],
  osaka: [
    { id: "o1", name: { ko: "도톤보리 타코야키", en: "Dotonbori Takoyaki" }, cat: "street", area: "nightlife", menu: { ko: "타코야키", en: "Takoyaki" }, menuPrice: 700, perMin: 700, perMax: 1200, rating: 4.6, reviews: 5320, walkMin: 1, waitMin: 15, image: "/images/food-osaka-1.webp" },
    { id: "o2", name: { ko: "난바 오코노미야키", en: "Namba Okonomiyaki" }, cat: "korean", area: "downtown", menu: { ko: "오코노미야키", en: "Okonomiyaki" }, menuPrice: 1400, perMin: 1400, perMax: 2200, rating: 4.7, reviews: 2410, walkMin: 4, image: "/images/food-osaka-2.webp" },
    { id: "o3", name: { ko: "신세카이 쿠시카츠", en: "Shinsekai Kushikatsu" }, cat: "street", area: "nightlife", menu: { ko: "쿠시카츠", en: "Kushikatsu skewers" }, menuPrice: 1800, perMin: 1800, perMax: 3000, rating: 4.4, reviews: 1980, walkMin: 6, image: "/images/food-osaka-3.webp" },
    { id: "o4", name: { ko: "메론빵 야키", en: "Melonpan Yaki" }, cat: "bakery", area: "station", menu: { ko: "메론빵", en: "Melonpan" }, menuPrice: 300, perMin: 300, perMax: 800, rating: 4.3, reviews: 760, walkMin: 3, image: "/images/food-osaka-4.webp" },
  ],
  bangkok: [
    { id: "bk1", name: { ko: "카오산 팟타이", en: "Khao San Pad Thai" }, cat: "thai", area: "oldtown", menu: { ko: "팟타이", en: "Pad Thai" }, menuPrice: 120, perMin: 120, perMax: 200, rating: 4.5, reviews: 4120, walkMin: 2, image: "/images/food-bangkok-1.webp" },
    { id: "bk2", name: { ko: "똠얌꿍 하우스", en: "Tom Yum House" }, cat: "thai", area: "riverside", menu: { ko: "똠얌꿍", en: "Tom yum goong" }, menuPrice: 220, perMin: 220, perMax: 350, rating: 4.6, reviews: 2210, walkMin: 5, image: "/images/food-bangkok-2.webp" },
    { id: "bk3", name: { ko: "망고 스티키 라이스", en: "Mango Sticky Rice" }, cat: "dessert", area: "market", menu: { ko: "망고 스티키 라이스", en: "Mango sticky rice" }, menuPrice: 120, perMin: 120, perMax: 200, rating: 4.7, reviews: 1640, walkMin: 3, image: "/images/food-bangkok-3.webp" },
    { id: "bk4", name: { ko: "차트라무엑 타이티", en: "Chatramue Thai Tea" }, cat: "cafe", area: "shopping", menu: { ko: "타이티", en: "Thai iced tea" }, menuPrice: 60, perMin: 60, perMax: 120, rating: 4.4, reviews: 3020, walkMin: 4, image: "/images/food-bangkok-4.webp" },
  ],
  paris: [
    { id: "p1", name: { ko: "르 프티 클레르", en: "Le Petit Clair" }, cat: "bakery", area: "oldtown", menu: { ko: "크루아상", en: "Croissant" }, menuPrice: 4, perMin: 4, perMax: 10, rating: 4.6, reviews: 1820, walkMin: 3, image: "/images/food-paris-1.webp" },
    { id: "p2", name: { ko: "부숑 르 파리", en: "Bouchon Le Paris" }, cat: "french", area: "downtown", menu: { ko: "스테이크 프리트", en: "Steak frites" }, menuPrice: 32, perMin: 32, perMax: 55, rating: 4.7, reviews: 2410, walkMin: 6, waitMin: 15, image: "/images/food-paris-2.webp" },
    { id: "p3", name: { ko: "라 메종 뒤 마카롱", en: "La Maison du Macaron" }, cat: "dessert", area: "shopping", menu: { ko: "마카롱", en: "Macaron" }, menuPrice: 2.5, perMin: 8, perMax: 18, rating: 4.5, reviews: 980, walkMin: 4, image: "/images/food-paris-3.webp" },
    { id: "p4", name: { ko: "카페 드 마레", en: "Cafe de Marais" }, cat: "cafe", area: "oldtown", menu: { ko: "카페 크렘", en: "Cafe creme" }, menuPrice: 5, perMin: 5, perMax: 12, rating: 4.4, reviews: 1440, walkMin: 2, image: "/images/food-paris-4.webp" },
  ],
  london: [
    { id: "l1", name: { ko: "더 코너 피시", en: "The Corner Fish" }, cat: "british", area: "market", menu: { ko: "피시앤칩스", en: "Fish & chips" }, menuPrice: 16, perMin: 16, perMax: 24, rating: 4.4, reviews: 2310, walkMin: 4, image: "/images/food-london-1.webp" },
    { id: "l2", name: { ko: "리젠트 티룸", en: "Regent Tea Room" }, cat: "cafe", area: "downtown", menu: { ko: "애프터눈티", en: "Afternoon tea" }, menuPrice: 35, perMin: 35, perMax: 55, rating: 4.7, reviews: 1680, walkMin: 7, image: "/images/food-london-2.webp" },
    { id: "l3", name: { ko: "선데이 로스트 하우스", en: "Sunday Roast House" }, cat: "british", area: "riverside", menu: { ko: "선데이 로스트", en: "Sunday roast" }, menuPrice: 19, perMin: 19, perMax: 28, rating: 4.6, reviews: 1420, walkMin: 5, image: "/images/food-london-3.webp" },
    { id: "l4", name: { ko: "캠든 브렉퍼스트", en: "Camden Breakfast" }, cat: "british", area: "market", menu: { ko: "풀 잉글리시", en: "Full English" }, menuPrice: 14, perMin: 14, perMax: 20, rating: 4.3, reviews: 1120, walkMin: 3, image: "/images/food-london-4.webp" },
  ],
  newyork: [
    { id: "n1", name: { ko: "브루클린 베이글", en: "Brooklyn Bagel" }, cat: "bakery", area: "nightlife", menu: { ko: "베이글", en: "Bagel & cream cheese" }, menuPrice: 7, perMin: 7, perMax: 14, rating: 4.6, reviews: 3210, walkMin: 4, image: "/images/food-newyork-1.webp" },
    { id: "n2", name: { ko: "조 피자", en: "Joe's Pizza" }, cat: "american", area: "downtown", menu: { ko: "치즈 피자", en: "Cheese slice" }, menuPrice: 5, perMin: 5, perMax: 12, rating: 4.7, reviews: 5120, walkMin: 2, image: "/images/food-newyork-2.webp" },
    { id: "n3", name: { ko: "주니어 치즈케이크", en: "Junior's Cheesecake" }, cat: "dessert", area: "downtown", menu: { ko: "치즈케이크", en: "Cheesecake" }, menuPrice: 9, perMin: 9, perMax: 16, rating: 4.5, reviews: 2410, walkMin: 5, image: "/images/food-newyork-3.webp" },
    { id: "n4", name: { ko: "루프탑 230", en: "Rooftop 230" }, cat: "bar", area: "nightlife", menu: { ko: "칵테일", en: "Cocktail" }, menuPrice: 18, perMin: 18, perMax: 35, rating: 4.4, reviews: 1360, walkMin: 8, image: "/images/food-newyork-4.webp" },
  ],
  danang: [
    { id: "d1", name: { ko: "반미 퐁", en: "Banh Mi Phuong" }, cat: "vietnamese", area: "oldtown", menu: { ko: "반미", en: "Banh mi" }, menuPrice: 35000, perMin: 35000, perMax: 60000, rating: 4.7, reviews: 4820, walkMin: 3, waitMin: 10, image: "/images/food-danang-1.webp" },
    { id: "d2", name: { ko: "포 하이", en: "Pho Hai" }, cat: "vietnamese", area: "downtown", menu: { ko: "쌀국수", en: "Pho" }, menuPrice: 50000, perMin: 50000, perMax: 80000, rating: 4.6, reviews: 2140, walkMin: 4, image: "/images/food-danang-2.webp" },
    { id: "d3", name: { ko: "미케 반쎄오", en: "My Khe Banh Xeo" }, cat: "vietnamese", area: "beach", menu: { ko: "반쎄오", en: "Banh xeo" }, menuPrice: 70000, perMin: 70000, perMax: 120000, rating: 4.5, reviews: 1620, walkMin: 5, image: "/images/food-danang-3.webp" },
    { id: "d4", name: { ko: "콩 카페", en: "Cong Caphe" }, cat: "cafe", area: "riverside", menu: { ko: "코코넛 커피", en: "Coconut coffee" }, menuPrice: 30000, perMin: 30000, perMax: 60000, rating: 4.4, reviews: 2310, walkMin: 3, image: "/images/food-danang-4.webp" },
  ],
};
