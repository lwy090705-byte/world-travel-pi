import Link from "next/link";

const GROUPS = [
  {
    title: "여행지 · 풍경",
    items: [
      ["강릉 경포해변", "https://commons.wikimedia.org/w/index.php?search=Gyeongpo+beach+Gangneung"],
      ["부산 해운대", "https://commons.wikimedia.org/w/index.php?search=Haeundae+beach+Busan"],
      ["도쿄", "https://commons.wikimedia.org/w/index.php?search=Tokyo+skyline+Shinjuku"],
      ["제주 성산일출봉", "https://commons.wikimedia.org/w/index.php?search=Seongsan+Ilchulbong"],
      ["경주 불국사", "https://commons.wikimedia.org/w/index.php?search=Bulguksa"],
      ["오사카 도톤보리", "https://commons.wikimedia.org/w/index.php?search=Dotonbori+Osaka+night"],
      ["방콕 왓아룬", "https://commons.wikimedia.org/w/index.php?search=Wat+Arun+Bangkok"],
      ["파리 에펠탑", "https://commons.wikimedia.org/w/index.php?search=Eiffel+Tower+sunset+skyline"],
      ["런던 타워브리지", "https://commons.wikimedia.org/w/index.php?search=Tower+Bridge+London"],
      ["뉴욕 맨해튼", "https://commons.wikimedia.org/w/index.php?search=Manhattan+skyline+sunset"],
      ["다낭 용다리", "https://commons.wikimedia.org/w/index.php?search=Da+Nang+Dragon+Bridge"],
      ["시드니 오페라하우스", "https://commons.wikimedia.org/w/index.php?search=Sydney+Opera+House+Circular+Quay"],
      ["골드코스트 해변", "https://commons.wikimedia.org/w/index.php?search=Gold+Coast+Queensland+beach+skyline"],
      ["두바이 스카이라인", "https://commons.wikimedia.org/w/index.php?search=Dubai+skyline+Burj+Khalifa"],
      ["카이로 기자 피라미드", "https://commons.wikimedia.org/w/index.php?search=Great+Pyramids+Giza"],
      ["리우 슈가로프", "https://commons.wikimedia.org/w/index.php?search=Rio+de+Janeiro+Sugarloaf+Mountain"],
      ["상파울루 야경", "https://commons.wikimedia.org/w/index.php?search=Sao+Paulo+skyline"],
    ],
  },
  {
    title: "음식",
    items: [
      ["물회 · 순두부 · 감자옹심이 (시안 제작 이미지)", "https://commons.wikimedia.org/w/index.php?search=Korean+food"],
      ["돼지국밥 · 밀면 · 어묵 · 호떡", "https://commons.wikimedia.org/w/index.php?search=Korean+food+busan"],
      ["흑돼지 · 고기국수 · 해물뚝배기", "https://commons.wikimedia.org/w/index.php?search=Jeju+food"],
      ["황남빵 · 한정식 · 쌈밥 · 말차", "https://commons.wikimedia.org/w/index.php?search=Korean+food+gyeongju"],
      ["스시 · 라멘 · 몬자야키 · 말차", "https://commons.wikimedia.org/w/index.php?search=Japanese+food"],
      ["타코야키 · 오코노미야키 · 쿠시카츠", "https://commons.wikimedia.org/w/index.php?search=Osaka+food"],
      ["팟타이 · 똠얌꿍 · 망고 스티키 라이스", "https://commons.wikimedia.org/w/index.php?search=Thai+food"],
      ["크루아상 · 스테이크 프리트 · 마카롱", "https://commons.wikimedia.org/w/index.php?search=French+food"],
      ["피시앤칩스 · 애프터눈티 · 로스트", "https://commons.wikimedia.org/w/index.php?search=British+food"],
      ["베이글 · 뉴욕 피자 · 치즈케이크", "https://commons.wikimedia.org/w/index.php?search=New+York+food"],
      ["반미 · 쌀국수 · 반쎄오 · 커피", "https://commons.wikimedia.org/w/index.php?search=Vietnamese+food"],
      ["미트파이 · 배러먼디 · 플랫화이트", "https://commons.wikimedia.org/w/index.php?search=Australian+food"],
      ["샤와르마 · 후무스 · 메제", "https://commons.wikimedia.org/w/index.php?search=Middle+Eastern+food"],
      ["코샤리 · 팔라펠 · 민트티", "https://commons.wikimedia.org/w/index.php?search=Egyptian+food"],
      ["페이조아다 · 파웅지케이주 · 아사이", "https://commons.wikimedia.org/w/index.php?search=Brazilian+food"],
    ],
  },
  {
    title: "숙소",
    items: [
      ["호텔 객실 · 스위트 · 풀 · 한옥 · 로비", "https://commons.wikimedia.org/w/index.php?search=hotel+room+interior"],
    ],
  },
];

export const metadata = { title: "사진 출처 · Photo credits" };

export default function CreditsPage() {
  return (
    <main className="credits">
      <h1>사진 출처 · Photo credits</h1>
      <p>
        여행지·음식·숙소 사진은 Wikimedia Commons에서 자유 라이선스(CC BY, CC BY-SA, 퍼블릭 도메인)로 제공되는
        이미지를 사용했습니다. 강릉·부산·도쿄 일부와 시안용 음식 사진은 시안 제작 이미지입니다. 홈 상단의 3D 세계
        랜드마크 일러스트(세계여행 히어로)는 시안 제작 이미지입니다. 각 사진의 원본과 라이선스는 아래 Commons
        링크에서 확인할 수 있습니다.
      </p>
      {GROUPS.map((g) => (
        <section key={g.title} style={{ marginTop: 18 }}>
          <h2 style={{ fontSize: 15 }}>{g.title}</h2>
          <ul>
            {g.items.map(([label, href]) => (
              <li key={label}>
                <a href={href} target="_blank" rel="noreferrer" style={{ textDecoration: "underline" }}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <p style={{ marginTop: 18 }}>
        국가 깃발: <a href="https://flagcdn.com" target="_blank" rel="noreferrer">flagcdn.com</a>. 폰트: Pretendard
        (SIL Open Font License).
      </p>
      <p style={{ marginTop: 18 }}>
        <Link href="/" style={{ color: "#1f62f5", fontWeight: 800 }}>
          ← 세계여행으로 돌아가기
        </Link>
      </p>
    </main>
  );
}
