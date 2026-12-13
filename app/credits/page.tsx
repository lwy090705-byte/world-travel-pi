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
      ["로스앤젤레스 산타모니카", "https://commons.wikimedia.org/w/index.php?search=Santa+Monica+Pier+Los+Angeles"],
      ["호놀룰루 와이키키", "https://commons.wikimedia.org/w/index.php?search=Waikiki+Beach+Diamond+Head"],
      ["밴쿠버 스카이라인", "https://commons.wikimedia.org/w/index.php?search=Vancouver+skyline+Canada+Place"],
      ["로마 콜로세움", "https://commons.wikimedia.org/w/index.php?search=Colosseum+Rome"],
      ["바르셀로나 사그라다 파밀리아", "https://commons.wikimedia.org/w/index.php?search=Sagrada+Familia+Barcelona"],
      ["부에노스아이레스 카미니토", "https://commons.wikimedia.org/w/index.php?search=Caminito+La+Boca+Buenos+Aires"],
      ["쿠스코 마추픽추", "https://commons.wikimedia.org/w/index.php?search=Machu+Picchu"],
      ["멜버른 야경", "https://commons.wikimedia.org/w/index.php?search=Melbourne+skyline+Yarra"],
      ["퀸스타운 와카티푸 호수", "https://commons.wikimedia.org/w/index.php?search=Queenstown+Lake+Wakatipu"],
      ["아부다비 셰이크 자이드 모스크", "https://commons.wikimedia.org/w/index.php?search=Sheikh+Zayed+Grand+Mosque"],
      ["케이프타운 테이블마운틴", "https://commons.wikimedia.org/w/index.php?search=Cape+Town+Table+Mountain"],
      ["발리 울른 다누 브라탄", "https://commons.wikimedia.org/w/index.php?search=Pura+Ulun+Danu+Bratan"],
      ["타이베이 101", "https://commons.wikimedia.org/w/index.php?search=Taipei+101+skyline"],
      ["싱가포르 마리나베이", "https://commons.wikimedia.org/w/index.php?search=Marina+Bay+Sands+Singapore"],
      ["상하이 와이탄", "https://commons.wikimedia.org/w/index.php?search=Shanghai+Bund+skyline"],
      ["검색한 세계 도시 (위키백과 대표 사진)", "https://ko.wikipedia.org"],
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
      ["버거 · 타코 · 아사이볼 (미국)", "https://commons.wikimedia.org/w/index.php?search=American+food"],
      ["포케 · 말라사다 · 로코모코 (하와이)", "https://commons.wikimedia.org/w/index.php?search=Hawaiian+food"],
      ["연어 타코 · 핫도그 · 대게 (밴쿠버)", "https://commons.wikimedia.org/w/index.php?search=Canadian+food"],
      ["카르보나라 · 피자 · 젤라토 (로마)", "https://commons.wikimedia.org/w/index.php?search=Roman+food"],
      ["타파스 · 하몽 · 추로스 (바르셀로나)", "https://commons.wikimedia.org/w/index.php?search=Spanish+food"],
      ["아사도 · 엠파나다 · 메디알루나 (아르헨티나)", "https://commons.wikimedia.org/w/index.php?search=Argentine+food"],
      ["치차론 · 퀴노아 수프 · 코카차 (페루)", "https://commons.wikimedia.org/w/index.php?search=Peruvian+food"],
      ["소시지롤 · 플랫화이트 · 딤섬 (멜버른)", "https://commons.wikimedia.org/w/index.php?search=Australian+food"],
      ["버거 · 그린립 홍합 · 미트파이 (퀸스타운)", "https://commons.wikimedia.org/w/index.php?search=New+Zealand+food"],
      ["샤와르마 · 아랍 커피 · 케밥 (아부다비)", "https://commons.wikimedia.org/w/index.php?search=Emirati+food"],
      ["보보티 · 브라이 · 플랫화이트 (케이프타운)", "https://commons.wikimedia.org/w/index.php?search=South+African+food"],
      ["나시 캄푸르 · 바비 굴링 · 코피 루왁 (발리)", "https://commons.wikimedia.org/w/index.php?search=Balinese+food"],
      ["지파이 · 샤오롱바오 · 버블티 (대만)", "https://commons.wikimedia.org/w/index.php?search=Taiwanese+food"],
      ["치킨라이스 · 스시 · 카야 토스트 (싱가포르)", "https://commons.wikimedia.org/w/index.php?search=Singaporean+food"],
      ["생젠바오 · 샤오롱바오 · 자스민차 (상하이)", "https://commons.wikimedia.org/w/index.php?search=Shanghai+food"],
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
        링크에서 확인할 수 있습니다. 검색으로 찾은 세계 도시는 위키백과 문서의 대표 사진을 그때그때 불러오며, 사진마다
        문서 링크를 함께 표시합니다.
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
