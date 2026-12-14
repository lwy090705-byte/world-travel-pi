import type { Lang } from "./i18n";

/**
 * 개인정보처리방침 · 이용약관 (12개국어).
 * 사업자 정보는 상호·등록번호·문의 이메일만 표시한다. (대표자 개인 성명은 넣지 않는다)
 */
export const BIZ = {
  companyKo: "주식회사 더모아",
  companyEn: "The More Co., Ltd.",
  regNo: "293-88-02200",
  email: "lwy090705@gmail.com",
  appKo: "세계여행",
  appEn: "World Travel",
  url: "https://world-travel-pi.vercel.app",
};

export interface LegalDoc {
  /** 문서 제목 */
  title: string;
  /** 시행일 표기 */
  updated: string;
  intro: string;
  sections: { h: string; p: string }[];
  /** 사업자 정보 항목 이름 */
  bizTitle: string;
  labels: { company: string; regNo: string; contact: string; app: string };
}

const UPDATED: Record<Lang, string> = {
  ko: "시행일 2026년 12월 14일",
  en: "Effective December 14, 2026",
  ja: "施行日 2026年12月14日",
  zh: "生效日 2026年12月14日",
  es: "Vigente desde el 14 de diciembre de 2026",
  fr: "En vigueur le 14 décembre 2026",
  de: "Gültig ab 14. Dezember 2026",
  pt: "Em vigor desde 14 de dezembro de 2026",
  vi: "Có hiệu lực từ ngày 14 tháng 12 năm 2026",
  th: "มีผลตั้งแต่วันที่ 14 ธันวาคม 2026",
  id: "Berlaku 14 Desember 2026",
  ru: "Действует с 14 декабря 2026 г.",
};

export const PRIVACY: Record<Lang, LegalDoc> = {
  ko: {
    title: "개인정보처리방침",
    updated: UPDATED.ko,
    intro:
      "『세계여행』(이하 '앱')은 이용자의 개인정보를 필요한 만큼만 다루며, 아래와 같이 처리 방침을 밝힙니다.",
    sections: [
      {
        h: "1. 처리하는 정보",
        p: "Pi Browser에서 π 로그인하면 Pi 사용자 식별자(UID)와 사용자명을 받습니다. 여행지·언어·준비물 체크·저장한 일정·포인트는 서버가 아니라 이용자 기기의 브라우저 저장소(localStorage)에 보관합니다. π 결제 시에는 결제 식별자와 거래 번호를 서버에서 확인합니다.",
      },
      {
        h: "2. 이용 목적",
        p: "로그인 상태 유지, 여행지별 준비물·일정·포인트 제공, π 결제의 승인과 완료 확인에만 사용하며, 다른 목적으로 이용하지 않습니다.",
      },
      {
        h: "3. 보관과 삭제",
        p: "기기에 저장된 데이터는 앱에서 로그아웃하거나 브라우저 저장소를 지우면 함께 삭제됩니다. 결제 기록은 Pi Network의 정책에 따라 처리됩니다.",
      },
      {
        h: "4. 제3자 제공과 외부 서비스",
        p: "개인정보를 판매하거나 제3자에게 제공하지 않습니다. 사진(위키미디어), 지명 검색(OpenStreetMap Nominatim·Photon), 환율·시세 정보 같은 공개 API를 이용하지만 이때 개인정보는 전송되지 않습니다. 항공권·숙소·지도 등 외부 링크로 이동하면 해당 서비스의 개인정보 정책이 적용됩니다.",
      },
      {
        h: "5. 이용자의 권리",
        p: "언제든지 로그아웃하거나 기기 저장 데이터를 삭제할 수 있고, 아래 문의 이메일로 열람·삭제를 요청할 수 있습니다.",
      },
      {
        h: "6. 아동의 개인정보",
        p: "앱은 만 14세 미만 아동을 대상으로 하지 않으며, 아동의 개인정보를 의도적으로 수집하지 않습니다.",
      },
      {
        h: "7. 방침의 변경과 문의",
        p: "방침이 바뀌면 이 페이지에 시행일과 함께 게시합니다. 문의는 아래 이메일로 받습니다.",
      },
    ],
    bizTitle: "사업자 정보",
    labels: { company: "상호", regNo: "사업자등록번호", contact: "문의", app: "앱" },
  },
  en: {
    title: "Privacy Policy",
    updated: UPDATED.en,
    intro:
      "World Travel (the \"App\") handles only the personal data it needs. This policy explains what it collects and why.",
    sections: [
      {
        h: "1. What we handle",
        p: "When you sign in with π in the Pi Browser, we receive your Pi user ID (UID) and username. Destination, language, packing checks, saved plans and points are kept in your device's browser storage (localStorage), not on a server. For π payments we verify the payment identifier and transaction ID with the Pi platform.",
      },
      {
        h: "2. Why we use it",
        p: "To keep you signed in, to show packing lists, plans and points for your destination, and to confirm π payment approval and completion. We do not use it for anything else.",
      },
      {
        h: "3. Retention and deletion",
        p: "Data stored on your device is removed when you log out or clear your browser storage. Payment records are handled under Pi Network's policies.",
      },
      {
        h: "4. Sharing and external services",
        p: "We do not sell or share personal data with third parties. The App uses public APIs such as Wikimedia (photos), OpenStreetMap Nominatim and Photon (place search) and exchange-rate feeds; no personal data is sent to them. Following links to flights, stays or maps takes you to services with their own privacy policies.",
      },
      {
        h: "5. Your choices",
        p: "You can log out or delete the data saved on your device at any time, and you can request access or deletion by email below.",
      },
      {
        h: "6. Children",
        p: "The App is not intended for children under 14 and does not knowingly collect their personal data.",
      },
      {
        h: "7. Changes and contact",
        p: "If this policy changes, we post the new version on this page with its effective date. Questions go to the email below.",
      },
    ],
    bizTitle: "Business information",
    labels: { company: "Company", regNo: "Business registration no.", contact: "Contact", app: "App" },
  },
  ja: {
    title: "プライバシーポリシー",
    updated: UPDATED.ja,
    intro:
      "「世界旅行」(以下「本アプリ」) は、必要な範囲でのみ個人情報を取り扱い、以下のとおり方針を定めます。",
    sections: [
      {
        h: "1. 取得する情報",
        p: "Pi Browser で π ログインすると、Pi のユーザー識別子 (UID) とユーザー名を受け取ります。旅行先・言語・持ち物チェック・保存した日程・ポイントはサーバーではなく端末のブラウザ保存領域 (localStorage) に保管します。π 決済では決済識別子と取引番号をサーバーで確認します。",
      },
      {
        h: "2. 利用目的",
        p: "ログイン状態の維持、旅行先ごとの持ち物・日程・ポイントの表示、π 決済の承認と完了確認のみに利用し、それ以外の目的では利用しません。",
      },
      {
        h: "3. 保管と削除",
        p: "端末に保存されたデータは、ログアウトまたはブラウザ保存領域の削除で消去されます。決済記録は Pi Network のポリシーに従って処理されます。",
      },
      {
        h: "4. 第三者提供と外部サービス",
        p: "個人情報を販売・提供することはありません。写真 (Wikimedia)、地名検索 (OpenStreetMap Nominatim・Photon)、為替・相場情報などの公開 API を利用しますが、個人情報は送信されません。航空券・宿・地図などの外部リンク先では、各サービスのポリシーが適用されます。",
      },
      {
        h: "5. 利用者の権利",
        p: "いつでもログアウトや端末データの削除ができ、下記メールで開示・削除を請求できます。",
      },
      {
        h: "6. 子どもの個人情報",
        p: "本アプリは 14 歳未満の子どもを対象としておらず、子どもの個人情報を意図的に収集しません。",
      },
      {
        h: "7. 変更とお問い合わせ",
        p: "方針を変更する場合は、施行日とともにこのページに掲載します。お問い合わせは下記メールへ。",
      },
    ],
    bizTitle: "事業者情報",
    labels: { company: "商号", regNo: "事業者登録番号", contact: "お問い合わせ", app: "アプリ" },
  },
  zh: {
    title: "隐私政策",
    updated: UPDATED.zh,
    intro: "「世界旅行」（以下“本应用”）仅在必要范围内处理个人信息，并说明如下。",
    sections: [
      {
        h: "1. 处理的信息",
        p: "在 Pi Browser 中使用 π 登录时，我们会收到 Pi 用户标识（UID）和用户名。旅行地、语言、行李清单、保存的行程和积分保存在您设备的浏览器存储（localStorage）中，而非服务器。π 支付时在服务器确认支付标识和交易编号。",
      },
      {
        h: "2. 使用目的",
        p: "仅用于保持登录状态、显示各地点的行李清单·行程·积分，以及确认 π 支付的批准与完成，不用于其他目的。",
      },
      {
        h: "3. 保存与删除",
        p: "退出登录或清除浏览器存储后，设备上的数据会一并删除。支付记录按 Pi Network 的政策处理。",
      },
      {
        h: "4. 第三方提供与外部服务",
        p: "不出售或向第三方提供个人信息。应用使用照片（Wikimedia）、地名搜索（OpenStreetMap Nominatim、Photon）、汇率行情等公开 API，但不会发送个人信息。跳转到机票、住宿、地图等外部链接后，适用相应服务的隐私政策。",
      },
      {
        h: "5. 用户权利",
        p: "您可以随时退出登录或删除设备上的数据，也可通过下方邮箱请求查阅或删除。",
      },
      {
        h: "6. 儿童个人信息",
        p: "本应用不面向未满 14 周岁的儿童，也不会故意收集儿童的个人信息。",
      },
      {
        h: "7. 变更与联系",
        p: "政策变更时会在本页面公布并注明生效日期。咨询请联系下方邮箱。",
      },
    ],
    bizTitle: "经营者信息",
    labels: { company: "商号", regNo: "营业执照号", contact: "联系", app: "应用" },
  },
  es: {
    title: "Política de privacidad",
    updated: UPDATED.es,
    intro:
      "World Travel (la «App») trata solo los datos personales que necesita. Esta política explica qué recoge y para qué.",
    sections: [
      {
        h: "1. Qué datos tratamos",
        p: "Al iniciar sesión con π en Pi Browser recibimos tu identificador de usuario de Pi (UID) y tu nombre de usuario. El destino, el idioma, las listas de equipaje, los planes guardados y los puntos se guardan en el almacenamiento del navegador de tu dispositivo (localStorage), no en un servidor. En los pagos con π verificamos el identificador de pago y el ID de transacción con la plataforma Pi.",
      },
      {
        h: "2. Para qué los usamos",
        p: "Para mantener tu sesión, mostrar listas, planes y puntos de tu destino y confirmar la aprobación y el cierre del pago con π. No los usamos para otra cosa.",
      },
      {
        h: "3. Conservación y eliminación",
        p: "Los datos del dispositivo desaparecen al cerrar sesión o borrar el almacenamiento del navegador. Los registros de pago se rigen por las políticas de Pi Network.",
      },
      {
        h: "4. Cesión y servicios externos",
        p: "No vendemos ni cedemos datos personales. La App usa API públicas como Wikimedia (fotos), OpenStreetMap Nominatim y Photon (búsqueda de lugares) y tipos de cambio; no se envían datos personales. Los enlaces a vuelos, alojamientos o mapas llevan a servicios con sus propias políticas.",
      },
      {
        h: "5. Tus derechos",
        p: "Puedes cerrar sesión o borrar los datos del dispositivo cuando quieras y solicitar acceso o supresión por el correo indicado abajo.",
      },
      {
        h: "6. Menores",
        p: "La App no está dirigida a menores de 14 años y no recoge sus datos a sabiendas.",
      },
      {
        h: "7. Cambios y contacto",
        p: "Si la política cambia, publicaremos la nueva versión en esta página con su fecha. Las consultas van al correo de abajo.",
      },
    ],
    bizTitle: "Datos del titular",
    labels: { company: "Empresa", regNo: "N.º de registro", contact: "Contacto", app: "App" },
  },
  fr: {
    title: "Politique de confidentialité",
    updated: UPDATED.fr,
    intro:
      "World Travel (l'« Application ») ne traite que les données personnelles nécessaires. Cette politique explique lesquelles et pourquoi.",
    sections: [
      {
        h: "1. Données traitées",
        p: "Lors d'une connexion avec π dans le Pi Browser, nous recevons votre identifiant utilisateur Pi (UID) et votre nom d'utilisateur. La destination, la langue, les listes de bagages, les programmes enregistrés et les points restent dans le stockage du navigateur de votre appareil (localStorage), pas sur un serveur. Pour les paiements en π, nous vérifions l'identifiant de paiement et l'ID de transaction auprès de la plateforme Pi.",
      },
      {
        h: "2. Finalités",
        p: "Maintenir votre session, afficher listes, programmes et points de votre destination, et confirmer l'approbation puis la réalisation du paiement en π. Aucun autre usage.",
      },
      {
        h: "3. Conservation et suppression",
        p: "Les données de l'appareil disparaissent à la déconnexion ou à l'effacement du stockage du navigateur. Les registres de paiement suivent les règles de Pi Network.",
      },
      {
        h: "4. Partage et services externes",
        p: "Aucune vente ni communication de données personnelles. L'Application utilise des API publiques (Wikimedia pour les photos, OpenStreetMap Nominatim et Photon pour la recherche de lieux, taux de change) sans leur transmettre de données personnelles. Les liens vers vols, hébergements ou cartes mènent à des services ayant leurs propres politiques.",
      },
      {
        h: "5. Vos droits",
        p: "Vous pouvez vous déconnecter ou effacer les données de l'appareil à tout moment et demander l'accès ou la suppression par l'e-mail ci-dessous.",
      },
      {
        h: "6. Mineurs",
        p: "L'Application ne s'adresse pas aux moins de 14 ans et ne collecte pas sciemment leurs données.",
      },
      {
        h: "7. Modifications et contact",
        p: "En cas de changement, la nouvelle version est publiée sur cette page avec sa date d'effet. Questions : e-mail ci-dessous.",
      },
    ],
    bizTitle: "Informations sur l'éditeur",
    labels: { company: "Société", regNo: "N° d'immatriculation", contact: "Contact", app: "Application" },
  },
  de: {
    title: "Datenschutzerklärung",
    updated: UPDATED.de,
    intro:
      "World Travel (die „App“) verarbeitet nur die personenbezogenen Daten, die sie braucht. Diese Erklärung beschreibt welche und wofür.",
    sections: [
      {
        h: "1. Verarbeitete Daten",
        p: "Bei der π-Anmeldung im Pi Browser erhalten wir deine Pi-Benutzerkennung (UID) und deinen Benutzernamen. Reiseziel, Sprache, Packlisten, gespeicherte Pläne und Punkte liegen im Browserspeicher deines Geräts (localStorage), nicht auf einem Server. Bei π-Zahlungen prüfen wir Zahlungskennung und Transaktions-ID bei der Pi-Plattform.",
      },
      {
        h: "2. Zwecke",
        p: "Nur für die Anmeldung, die Anzeige von Packlisten, Plänen und Punkten zum Ziel sowie die Bestätigung von Freigabe und Abschluss der π-Zahlung.",
      },
      {
        h: "3. Speicherung und Löschung",
        p: "Gerätedaten verschwinden beim Abmelden oder Löschen des Browserspeichers. Zahlungsbelege unterliegen den Regeln von Pi Network.",
      },
      {
        h: "4. Weitergabe und externe Dienste",
        p: "Keine Weitergabe oder kein Verkauf personenbezogener Daten. Die App nutzt öffentliche APIs (Wikimedia für Fotos, OpenStreetMap Nominatim und Photon für Ortssuche, Wechselkurse), an die keine personenbezogenen Daten gesendet werden. Links zu Flügen, Unterkünften oder Karten führen zu Diensten mit eigenen Datenschutzregeln.",
      },
      {
        h: "5. Deine Rechte",
        p: "Du kannst dich jederzeit abmelden oder Gerätedaten löschen und Auskunft bzw. Löschung per E-Mail unten verlangen.",
      },
      {
        h: "6. Kinder",
        p: "Die App richtet sich nicht an Kinder unter 14 Jahren und erhebt deren Daten nicht wissentlich.",
      },
      {
        h: "7. Änderungen und Kontakt",
        p: "Änderungen veröffentlichen wir mit Gültigkeitsdatum auf dieser Seite. Fragen an die E-Mail unten.",
      },
    ],
    bizTitle: "Anbieterangaben",
    labels: { company: "Unternehmen", regNo: "Registernummer", contact: "Kontakt", app: "App" },
  },
  pt: {
    title: "Política de Privacidade",
    updated: UPDATED.pt,
    intro:
      "O World Travel (o «App») trata apenas os dados pessoais de que precisa. Esta política explica quais e para quê.",
    sections: [
      {
        h: "1. Dados tratados",
        p: "Ao entrar com π no Pi Browser, recebemos seu identificador de usuário Pi (UID) e nome de usuário. Destino, idioma, listas de bagagem, roteiros salvos e pontos ficam no armazenamento do navegador do seu aparelho (localStorage), não em um servidor. Nos pagamentos em π verificamos o identificador de pagamento e o ID da transação na plataforma Pi.",
      },
      {
        h: "2. Finalidades",
        p: "Manter a sessão, mostrar listas, roteiros e pontos do destino e confirmar a aprovação e a conclusão do pagamento em π. Nada além disso.",
      },
      {
        h: "3. Retenção e exclusão",
        p: "Os dados do aparelho somem ao sair da conta ou limpar o armazenamento do navegador. Registros de pagamento seguem as políticas da Pi Network.",
      },
      {
        h: "4. Compartilhamento e serviços externos",
        p: "Não vendemos nem compartilhamos dados pessoais. O App usa APIs públicas (Wikimedia para fotos, OpenStreetMap Nominatim e Photon para busca de lugares, cotações), sem enviar dados pessoais. Links para voos, hospedagens ou mapas levam a serviços com políticas próprias.",
      },
      {
        h: "5. Seus direitos",
        p: "Você pode sair da conta ou apagar os dados do aparelho a qualquer momento e pedir acesso ou exclusão pelo e-mail abaixo.",
      },
      {
        h: "6. Crianças",
        p: "O App não se destina a menores de 14 anos e não coleta seus dados de forma consciente.",
      },
      {
        h: "7. Alterações e contato",
        p: "Mudanças são publicadas nesta página com a data de vigência. Dúvidas no e-mail abaixo.",
      },
    ],
    bizTitle: "Informações do responsável",
    labels: { company: "Empresa", regNo: "Nº de registro", contact: "Contato", app: "App" },
  },
  vi: {
    title: "Chính sách quyền riêng tư",
    updated: UPDATED.vi,
    intro:
      "World Travel (“Ứng dụng”) chỉ xử lý những dữ liệu cá nhân cần thiết. Chính sách này giải thích thu thập gì và để làm gì.",
    sections: [
      {
        h: "1. Dữ liệu xử lý",
        p: "Khi đăng nhập bằng π trong Pi Browser, chúng tôi nhận mã người dùng Pi (UID) và tên người dùng. Điểm đến, ngôn ngữ, danh sách hành lý, lịch trình đã lưu và điểm được lưu trong bộ nhớ trình duyệt trên thiết bị (localStorage), không phải trên máy chủ. Khi thanh toán bằng π, chúng tôi xác minh mã thanh toán và mã giao dịch với nền tảng Pi.",
      },
      {
        h: "2. Mục đích",
        p: "Duy trì đăng nhập, hiển thị danh sách, lịch trình và điểm cho điểm đến, và xác nhận việc phê duyệt, hoàn tất thanh toán π. Không dùng cho mục đích khác.",
      },
      {
        h: "3. Lưu trữ và xóa",
        p: "Dữ liệu trên thiết bị sẽ mất khi đăng xuất hoặc xóa bộ nhớ trình duyệt. Bản ghi thanh toán theo chính sách của Pi Network.",
      },
      {
        h: "4. Chia sẻ và dịch vụ bên ngoài",
        p: "Không bán hoặc cung cấp dữ liệu cá nhân. Ứng dụng dùng API công khai (Wikimedia cho ảnh, OpenStreetMap Nominatim và Photon cho tìm địa điểm, tỷ giá) và không gửi dữ liệu cá nhân tới đó. Liên kết tới vé máy bay, chỗ ở hay bản đồ dẫn đến dịch vụ có chính sách riêng.",
      },
      {
        h: "5. Quyền của bạn",
        p: "Bạn có thể đăng xuất hoặc xóa dữ liệu trên thiết bị bất cứ lúc nào và yêu cầu truy cập hoặc xóa qua email bên dưới.",
      },
      {
        h: "6. Trẻ em",
        p: "Ứng dụng không dành cho trẻ dưới 14 tuổi và không cố ý thu thập dữ liệu của trẻ.",
      },
      {
        h: "7. Thay đổi và liên hệ",
        p: "Khi thay đổi, phiên bản mới được đăng tại trang này kèm ngày hiệu lực. Mọi câu hỏi gửi tới email bên dưới.",
      },
    ],
    bizTitle: "Thông tin đơn vị vận hành",
    labels: { company: "Công ty", regNo: "Mã số đăng ký", contact: "Liên hệ", app: "Ứng dụng" },
  },
  th: {
    title: "นโยบายความเป็นส่วนตัว",
    updated: UPDATED.th,
    intro:
      "World Travel (“แอป”) ใช้ข้อมูลส่วนบุคคลเท่าที่จำเป็นเท่านั้น นโยบายนี้อธิบายว่าเก็บอะไรและเพื่ออะไร",
    sections: [
      {
        h: "1. ข้อมูลที่ใช้",
        p: "เมื่อเข้าสู่ระบบด้วย π ใน Pi Browser เราจะได้รับรหัสผู้ใช้ Pi (UID) และชื่อผู้ใช้ จุดหมาย ภาษา รายการเตรียมของ แพลนที่บันทึก และคะแนนถูกเก็บไว้ในพื้นที่จัดเก็บของเบราว์เซอร์บนเครื่อง (localStorage) ไม่ใช่บนเซิร์ฟเวอร์ สำหรับการชำระเงิน π เราตรวจสอบรหัสการชำระเงินและรหัสธุรกรรมกับแพลตฟอร์ม Pi",
      },
      {
        h: "2. วัตถุประสงค์",
        p: "เพื่อคงสถานะเข้าสู่ระบบ แสดงรายการ แพลน และคะแนนของจุดหมาย และยืนยันการอนุมัติและการเสร็จสิ้นการชำระเงิน π เท่านั้น",
      },
      {
        h: "3. การเก็บรักษาและการลบ",
        p: "ข้อมูลบนเครื่องจะหายเมื่อออกจากระบบหรือล้างพื้นที่จัดเก็บของเบราว์เซอร์ บันทึกการชำระเงินเป็นไปตามนโยบายของ Pi Network",
      },
      {
        h: "4. การเปิดเผยและบริการภายนอก",
        p: "เราไม่ขายหรือเปิดเผยข้อมูลส่วนบุคคล แอปใช้ API สาธารณะ (Wikimedia สำหรับภาพ, OpenStreetMap Nominatim และ Photon สำหรับค้นหาสถานที่, อัตราแลกเปลี่ยน) โดยไม่ส่งข้อมูลส่วนบุคคล ลิงก์ไปยังตั๋วเครื่องบิน ที่พัก หรือแผนที่จะนำไปสู่บริการที่มีนโยบายของตนเอง",
      },
      {
        h: "5. สิทธิของผู้ใช้",
        p: "คุณออกจากระบบหรือลบข้อมูลบนเครื่องได้ทุกเมื่อ และขอดูหรือลบข้อมูลผ่านอีเมลด้านล่าง",
      },
      {
        h: "6. เด็ก",
        p: "แอปไม่ได้มุ่งเน้นผู้ใช้อายุต่ำกว่า 14 ปี และไม่เก็บข้อมูลของเด็กโดยเจตนา",
      },
      {
        h: "7. การเปลี่ยนแปลงและติดต่อ",
        p: "หากมีการเปลี่ยนแปลง จะประกาศบนหน้านี้พร้อมวันที่มีผล ติดต่อได้ที่อีเมลด้านล่าง",
      },
    ],
    bizTitle: "ข้อมูลผู้ประกอบการ",
    labels: { company: "บริษัท", regNo: "เลขทะเบียน", contact: "ติดต่อ", app: "แอป" },
  },
  id: {
    title: "Kebijakan Privasi",
    updated: UPDATED.id,
    intro:
      "World Travel (\"Aplikasi\") hanya memproses data pribadi yang diperlukan. Kebijakan ini menjelaskan apa yang dikumpulkan dan untuk apa.",
    sections: [
      {
        h: "1. Data yang diproses",
        p: "Saat masuk dengan π di Pi Browser, kami menerima ID pengguna Pi (UID) dan nama pengguna. Destinasi, bahasa, daftar bawaan, rencana tersimpan, dan poin disimpan di penyimpanan browser perangkat Anda (localStorage), bukan di server. Untuk pembayaran π kami memverifikasi ID pembayaran dan ID transaksi ke platform Pi.",
      },
      {
        h: "2. Tujuan",
        p: "Menjaga sesi masuk, menampilkan daftar, rencana, dan poin destinasi, serta memastikan persetujuan dan penyelesaian pembayaran π. Tidak untuk tujuan lain.",
      },
      {
        h: "3. Penyimpanan dan penghapusan",
        p: "Data di perangkat hilang saat keluar atau menghapus penyimpanan browser. Catatan pembayaran mengikuti kebijakan Pi Network.",
      },
      {
        h: "4. Berbagi dan layanan eksternal",
        p: "Kami tidak menjual atau membagikan data pribadi. Aplikasi memakai API publik (Wikimedia untuk foto, OpenStreetMap Nominatim dan Photon untuk pencarian tempat, kurs) tanpa mengirim data pribadi. Tautan ke tiket, penginapan, atau peta menuju layanan dengan kebijakan sendiri.",
      },
      {
        h: "5. Hak Anda",
        p: "Anda dapat keluar atau menghapus data perangkat kapan saja dan meminta akses atau penghapusan lewat email di bawah.",
      },
      {
        h: "6. Anak",
        p: "Aplikasi tidak ditujukan untuk anak di bawah 14 tahun dan tidak sengaja mengumpulkan data mereka.",
      },
      {
        h: "7. Perubahan dan kontak",
        p: "Perubahan diumumkan di halaman ini beserta tanggal berlakunya. Pertanyaan ke email di bawah.",
      },
    ],
    bizTitle: "Informasi penyelenggara",
    labels: { company: "Perusahaan", regNo: "No. registrasi", contact: "Kontak", app: "Aplikasi" },
  },
  ru: {
    title: "Политика конфиденциальности",
    updated: UPDATED.ru,
    intro:
      "World Travel («Приложение») обрабатывает только необходимые персональные данные. Здесь описано, какие и зачем.",
    sections: [
      {
        h: "1. Какие данные обрабатываются",
        p: "При входе через π в Pi Browser мы получаем идентификатор пользователя Pi (UID) и имя пользователя. Направление, язык, списки вещей, сохранённые планы и баллы хранятся в памяти браузера на устройстве (localStorage), а не на сервере. При оплате в π мы проверяем идентификатор платежа и номер транзакции на платформе Pi.",
      },
      {
        h: "2. Для чего",
        p: "Только для сохранения входа, показа списков, планов и баллов по направлению и подтверждения одобрения и завершения платежа π.",
      },
      {
        h: "3. Хранение и удаление",
        p: "Данные на устройстве исчезают при выходе или очистке памяти браузера. Записи о платежах регулируются правилами Pi Network.",
      },
      {
        h: "4. Передача и внешние сервисы",
        p: "Мы не продаём и не передаём персональные данные. Приложение использует открытые API (Wikimedia для фото, OpenStreetMap Nominatim и Photon для поиска мест, курсы валют) и не отправляет им персональные данные. Ссылки на билеты, жильё и карты ведут на сервисы со своими правилами.",
      },
      {
        h: "5. Права пользователя",
        p: "Вы можете в любой момент выйти или удалить данные на устройстве, а также запросить доступ или удаление по почте ниже.",
      },
      {
        h: "6. Дети",
        p: "Приложение не предназначено для детей младше 14 лет и не собирает их данные намеренно.",
      },
      {
        h: "7. Изменения и контакты",
        p: "Изменения публикуются на этой странице с датой вступления в силу. Вопросы — на почту ниже.",
      },
    ],
    bizTitle: "Сведения об операторе",
    labels: { company: "Компания", regNo: "Регистрационный номер", contact: "Контакт", app: "Приложение" },
  },
};

export const TERMS: Record<Lang, LegalDoc> = {
  ko: {
    title: "이용약관",
    updated: UPDATED.ko,
    intro: "『세계여행』을 이용하기 전에 아래 약관을 확인해 주세요. 앱을 이용하면 이 약관에 동의한 것으로 봅니다.",
    sections: [
      {
        h: "1. 서비스 내용",
        p: "앱은 국내·해외 여행지 추천, 대중교통·자동차·택시 길찾기 안내, 주변 숙소·맛집 정보, 나라별 준비물 체크리스트, 검색한 도시의 3일 일정과 예상 경비를 12개국어로 제공합니다.",
      },
      {
        h: "2. 예상 정보의 한계",
        p: "거리·소요 시간·요금·숙소 가격·일정은 공개 데이터와 거리 계산으로 만든 예상치이며 실제와 다를 수 있습니다. 예약·탑승 전에 항공사·숙소·지도 등 원래 서비스에서 확인해야 하며, 예상치와 실제의 차이로 생긴 손해에 대해 앱은 책임지지 않습니다.",
      },
      {
        h: "3. π 결제와 포인트",
        p: "여행지 1곳의 프리미엄 일정은 π 1.5에 열립니다. 결제는 Pi Network를 통해 이루어지고, 앱은 결제 승인·완료를 확인한 뒤에만 잠금을 해제합니다. 한 번 열린 디지털 콘텐츠는 성격상 환불이 제한되며, 중복 결제나 오류가 있으면 아래 이메일로 알려 주세요. 출석 포인트(20P)와 50P 잠금 해제는 앱 안에서만 쓰는 값으로 현금 가치가 없습니다.",
      },
      {
        h: "4. 외부 링크",
        p: "항공권·숙소·지도·택시 등 외부 서비스로 이동하는 링크를 제공합니다. 그 서비스의 예약·결제·이용 조건은 해당 사업자의 약관을 따르며, 앱은 그 거래의 당사자가 아닙니다.",
      },
      {
        h: "5. 금지 행위",
        p: "자동화된 방법으로 과도하게 접속하거나, 서비스·데이터를 무단 복제·판매·변조하거나, 다른 이용자의 이용을 방해하는 행위를 금지합니다.",
      },
      {
        h: "6. 지식재산권",
        p: "앱의 화면·문구·구성은 운영자에게 있습니다. 여행지 사진은 위키미디어 공용의 라이선스를 따르며 출처는 '사진·데이터 출처' 화면에 표시합니다.",
      },
      {
        h: "7. 책임의 한계와 준거법",
        p: "천재지변, 통신 장애, 제3자 서비스 장애 등 앱이 통제할 수 없는 사유로 생긴 중단에 대해 책임을 지지 않습니다. 이 약관은 대한민국 법률에 따르며, 분쟁은 운영자 소재지 관할 법원에서 다룹니다.",
      },
    ],
    bizTitle: "사업자 정보",
    labels: { company: "상호", regNo: "사업자등록번호", contact: "문의", app: "앱" },
  },
  en: {
    title: "Terms of Service",
    updated: UPDATED.en,
    intro: "Please read these terms before using World Travel. Using the App means you agree to them.",
    sections: [
      {
        h: "1. The service",
        p: "The App offers travel suggestions in Korea and abroad, transit, driving and taxi directions, nearby stays and food, country packing checklists, and a 3-day plan with an estimated budget for the place you search, in 12 languages.",
      },
      {
        h: "2. Estimates",
        p: "Distances, travel times, fares, stay prices and plans are estimates built from public data and distance calculations and may differ from reality. Confirm with the airline, hotel or map before booking or boarding. The App is not liable for losses caused by such differences.",
      },
      {
        h: "3. π payments and points",
        p: "A premium plan for one destination unlocks for π 1.5. Payment runs through Pi Network, and the App unlocks only after server approval and completion are confirmed. Unlocked digital content is generally non-refundable; if you were charged twice or something went wrong, email us below. Check-in points (20P) and the 50P unlock have no cash value and work only inside the App.",
      },
      {
        h: "4. External links",
        p: "The App links to flights, stays, maps and taxi services. Their booking, payment and use are governed by their own terms; the App is not a party to those transactions.",
      },
      {
        h: "5. Prohibited use",
        p: "Do not access the service with excessive automation, copy, sell or alter its data without permission, or interfere with other users.",
      },
      {
        h: "6. Intellectual property",
        p: "Screens, text and structure belong to the operator. Destination photos follow Wikimedia Commons licenses and are credited on the photo and data credits screen.",
      },
      {
        h: "7. Liability and law",
        p: "We are not liable for interruptions caused by events outside our control, such as disasters, network failures or third-party outages. These terms are governed by the laws of the Republic of Korea, and disputes are heard by the court where the operator is located.",
      },
    ],
    bizTitle: "Business information",
    labels: { company: "Company", regNo: "Business registration no.", contact: "Contact", app: "App" },
  },
  ja: {
    title: "利用規約",
    updated: UPDATED.ja,
    intro: "「世界旅行」をご利用になる前に、以下の規約をご確認ください。利用をもって同意したものとみなします。",
    sections: [
      {
        h: "1. サービスの内容",
        p: "本アプリは、国内外の旅行先の提案、公共交通・車・タクシーの経路案内、周辺の宿・食事、国別の持ち物チェックリスト、検索した都市の3日間プランと予算目安を12言語で提供します。",
      },
      {
        h: "2. 目安情報の限界",
        p: "距離・所要時間・運賃・宿泊料金・日程は公開データと距離計算による目安であり、実際と異なる場合があります。予約・搭乗前に航空会社・宿・地図でご確認ください。目安と実際の差による損害について本アプリは責任を負いません。",
      },
      {
        h: "3. π 決済とポイント",
        p: "1都市のプレミアムプランは π 1.5 で解除されます。決済は Pi Network を通じて行われ、サーバーでの承認・完了を確認した後にのみ解除します。解除済みのデジタル内容は原則返金できません。二重請求や不具合があれば下記メールへご連絡ください。チェックインポイント (20P) と 50P 解除はアプリ内のみで有効で、現金価値はありません。",
      },
      {
        h: "4. 外部リンク",
        p: "航空券・宿・地図・タクシーなどの外部サービスへのリンクを提供します。予約・決済・利用条件は各事業者の規約に従い、本アプリはその取引の当事者ではありません。",
      },
      {
        h: "5. 禁止行為",
        p: "自動化による過度なアクセス、データの無断複製・販売・改変、他の利用者の利用を妨げる行為を禁止します。",
      },
      {
        h: "6. 知的財産",
        p: "画面・文章・構成は運営者に帰属します。旅行先の写真は Wikimedia Commons のライセンスに従い、「写真・データ出典」画面に出典を表示します。",
      },
      {
        h: "7. 責任の限界と準拠法",
        p: "災害・通信障害・第三者サービスの障害など、制御できない事由による中断について責任を負いません。本規約は大韓民国法に準拠し、紛争は運営者の所在地の裁判所で扱います。",
      },
    ],
    bizTitle: "事業者情報",
    labels: { company: "商号", regNo: "事業者登録番号", contact: "お問い合わせ", app: "アプリ" },
  },
  zh: {
    title: "服务条款",
    updated: UPDATED.zh,
    intro: "使用「世界旅行」前请阅读以下条款。使用本应用即视为同意本条款。",
    sections: [
      {
        h: "1. 服务内容",
        p: "本应用以12种语言提供国内外旅行地推荐、公共交通·自驾·出租车路线、周边住宿与美食、各国行李清单，以及搜索城市的3天行程和预算参考。",
      },
      {
        h: "2. 估算信息的局限",
        p: "距离、耗时、费用、住宿价格和行程均由公开数据和距离计算得出，可能与实际不同。预订或登机前请向航空公司、住宿或地图确认。因估算与实际差异造成的损失，本应用不承担责任。",
      },
      {
        h: "3. π 支付与积分",
        p: "一个目的地的付费行程以 π 1.5 解锁。支付通过 Pi Network 完成，只有在服务器确认批准和完成后才解锁。已解锁的数字内容原则上不可退款；如有重复扣款或错误，请通过下方邮箱联系。签到积分（20P）和 50P 解锁仅限应用内使用，不具现金价值。",
      },
      {
        h: "4. 外部链接",
        p: "应用提供前往机票、住宿、地图、出租车等外部服务的链接。其预订、支付和使用条件遵循相应运营者的条款，本应用不是该交易的当事方。",
      },
      {
        h: "5. 禁止行为",
        p: "禁止以自动化方式过度访问、未经许可复制·销售·篡改服务或数据，以及妨碍其他用户使用。",
      },
      {
        h: "6. 知识产权",
        p: "应用的界面、文字与结构归运营者所有。旅行地照片遵循 Wikimedia Commons 许可，并在「照片·数据来源」页面标注出处。",
      },
      {
        h: "7. 责任限制与准据法",
        p: "对于灾害、通信故障、第三方服务中断等不可控原因造成的中断不承担责任。本条款适用大韩民国法律，纠纷由运营者所在地法院管辖。",
      },
    ],
    bizTitle: "经营者信息",
    labels: { company: "商号", regNo: "营业执照号", contact: "联系", app: "应用" },
  },
  es: {
    title: "Términos del servicio",
    updated: UPDATED.es,
    intro: "Lee estos términos antes de usar World Travel. Usar la App implica aceptarlos.",
    sections: [
      {
        h: "1. El servicio",
        p: "La App ofrece sugerencias de viaje en Corea y el extranjero, indicaciones en transporte público, coche y taxi, alojamientos y comida cercanos, listas de equipaje por país y un plan de 3 días con presupuesto estimado para el lugar que busques, en 12 idiomas.",
      },
      {
        h: "2. Estimaciones",
        p: "Distancias, tiempos, tarifas, precios de alojamiento y planes son estimaciones a partir de datos públicos y cálculos de distancia y pueden diferir de la realidad. Confirma con la aerolínea, el alojamiento o el mapa antes de reservar o embarcar. La App no responde por pérdidas derivadas de esas diferencias.",
      },
      {
        h: "3. Pagos en π y puntos",
        p: "El plan premium de un destino se desbloquea por π 1.5. El pago se realiza a través de Pi Network y la App solo desbloquea tras confirmar la aprobación y la finalización en el servidor. El contenido digital desbloqueado no suele ser reembolsable; si hubo un cobro duplicado o un error, escríbenos al correo de abajo. Los puntos de asistencia (20P) y el desbloqueo por 50P no tienen valor en efectivo y solo funcionan en la App.",
      },
      {
        h: "4. Enlaces externos",
        p: "La App enlaza a vuelos, alojamientos, mapas y taxis. Sus reservas, pagos y uso se rigen por sus propios términos; la App no es parte de esas transacciones.",
      },
      {
        h: "5. Uso prohibido",
        p: "No accedas con automatización excesiva, no copies, vendas ni alteres datos sin permiso y no interfieras con otros usuarios.",
      },
      {
        h: "6. Propiedad intelectual",
        p: "Las pantallas, textos y estructura pertenecen al operador. Las fotos de destinos siguen las licencias de Wikimedia Commons y se acreditan en la pantalla de créditos.",
      },
      {
        h: "7. Responsabilidad y ley",
        p: "No respondemos por interrupciones por causas ajenas, como desastres, fallos de red o caídas de terceros. Estos términos se rigen por las leyes de la República de Corea y los litigios se llevan ante el tribunal del domicilio del operador.",
      },
    ],
    bizTitle: "Datos del titular",
    labels: { company: "Empresa", regNo: "N.º de registro", contact: "Contacto", app: "App" },
  },
  fr: {
    title: "Conditions d'utilisation",
    updated: UPDATED.fr,
    intro: "Veuillez lire ces conditions avant d'utiliser World Travel. Utiliser l'Application vaut acceptation.",
    sections: [
      {
        h: "1. Le service",
        p: "L'Application propose des idées de voyages en Corée et à l'étranger, des itinéraires en transports, en voiture et en taxi, des hébergements et restaurants proches, des listes de bagages par pays et un programme de 3 jours avec budget estimé pour le lieu recherché, en 12 langues.",
      },
      {
        h: "2. Estimations",
        p: "Distances, durées, tarifs, prix d'hébergement et programmes sont des estimations issues de données publiques et de calculs de distance et peuvent différer de la réalité. Vérifiez auprès de la compagnie, de l'hébergement ou de la carte avant toute réservation. L'Application n'est pas responsable des pertes dues à ces écarts.",
      },
      {
        h: "3. Paiements en π et points",
        p: "Le programme premium d'une destination se débloque pour π 1.5. Le paiement passe par Pi Network et l'Application ne débloque qu'après confirmation de l'approbation et de la finalisation côté serveur. Le contenu numérique débloqué n'est en principe pas remboursable ; en cas de double débit ou d'erreur, écrivez-nous à l'e-mail ci-dessous. Les points de présence (20P) et le déblocage à 50P n'ont aucune valeur monétaire et ne fonctionnent que dans l'Application.",
      },
      {
        h: "4. Liens externes",
        p: "L'Application renvoie vers des vols, hébergements, cartes et taxis. Leurs réservations, paiements et usages relèvent de leurs propres conditions ; l'Application n'est pas partie à ces transactions.",
      },
      {
        h: "5. Usages interdits",
        p: "Pas d'accès automatisé excessif, pas de copie, vente ou modification des données sans autorisation, pas d'entrave à l'usage des autres utilisateurs.",
      },
      {
        h: "6. Propriété intellectuelle",
        p: "Les écrans, textes et structure appartiennent à l'éditeur. Les photos de destinations suivent les licences Wikimedia Commons et sont créditées sur l'écran des crédits.",
      },
      {
        h: "7. Responsabilité et droit applicable",
        p: "Nous ne répondons pas des interruptions dues à des causes extérieures (catastrophes, pannes réseau, défaillances de tiers). Ces conditions sont régies par le droit de la République de Corée et les litiges relèvent du tribunal du siège de l'éditeur.",
      },
    ],
    bizTitle: "Informations sur l'éditeur",
    labels: { company: "Société", regNo: "N° d'immatriculation", contact: "Contact", app: "Application" },
  },
  de: {
    title: "Nutzungsbedingungen",
    updated: UPDATED.de,
    intro: "Bitte lies diese Bedingungen vor der Nutzung von World Travel. Mit der Nutzung stimmst du ihnen zu.",
    sections: [
      {
        h: "1. Der Dienst",
        p: "Die App bietet Reisevorschläge in Korea und weltweit, Wege mit ÖPNV, Auto und Taxi, nahe Unterkünfte und Essen, Packlisten je Land und einen 3-Tage-Plan mit geschätztem Budget für den gesuchten Ort – in 12 Sprachen.",
      },
      {
        h: "2. Schätzungen",
        p: "Entfernungen, Fahrzeiten, Preise, Unterkunftskosten und Pläne sind Schätzungen aus öffentlichen Daten und Distanzberechnungen und können abweichen. Prüfe vor Buchung oder Abflug bei Airline, Unterkunft oder Karte. Für Nachteile aus Abweichungen haftet die App nicht.",
      },
      {
        h: "3. π-Zahlungen und Punkte",
        p: "Der Premium-Plan für ein Ziel wird für π 1.5 freigeschaltet. Die Zahlung läuft über Pi Network; die App schaltet erst nach bestätigter Freigabe und bestätigtem Abschluss auf dem Server frei. Freigeschaltete digitale Inhalte sind grundsätzlich nicht erstattbar; bei Doppelabbuchung oder Fehlern schreib an die E-Mail unten. Check-in-Punkte (20P) und die 50P-Freischaltung haben keinen Geldwert und gelten nur in der App.",
      },
      {
        h: "4. Externe Links",
        p: "Die App verlinkt Flüge, Unterkünfte, Karten und Taxis. Deren Buchung, Zahlung und Nutzung folgen eigenen Bedingungen; die App ist nicht Partei dieser Geschäfte.",
      },
      {
        h: "5. Verbotene Nutzung",
        p: "Kein übermäßiger automatisierter Zugriff, kein unerlaubtes Kopieren, Verkaufen oder Verändern von Daten und keine Behinderung anderer Nutzer.",
      },
      {
        h: "6. Geistiges Eigentum",
        p: "Bildschirme, Texte und Struktur gehören dem Betreiber. Reisefotos folgen den Lizenzen von Wikimedia Commons und werden im Quellen-Screen genannt.",
      },
      {
        h: "7. Haftung und Recht",
        p: "Für Unterbrechungen durch höhere Gewalt, Netzstörungen oder Ausfälle Dritter haften wir nicht. Es gilt das Recht der Republik Korea; Gerichtsstand ist der Sitz des Betreibers.",
      },
    ],
    bizTitle: "Anbieterangaben",
    labels: { company: "Unternehmen", regNo: "Registernummer", contact: "Kontakt", app: "App" },
  },
  pt: {
    title: "Termos de Serviço",
    updated: UPDATED.pt,
    intro: "Leia estes termos antes de usar o World Travel. Usar o App significa concordar com eles.",
    sections: [
      {
        h: "1. O serviço",
        p: "O App oferece sugestões de viagem na Coreia e no exterior, rotas de transporte público, carro e táxi, hospedagens e comidas próximas, listas de bagagem por país e um roteiro de 3 dias com orçamento estimado para o lugar pesquisado, em 12 idiomas.",
      },
      {
        h: "2. Estimativas",
        p: "Distâncias, tempos, tarifas, preços de hospedagem e roteiros são estimativas feitas com dados públicos e cálculos de distância e podem diferir da realidade. Confirme com a companhia aérea, a hospedagem ou o mapa antes de reservar ou embarcar. O App não responde por perdas decorrentes dessas diferenças.",
      },
      {
        h: "3. Pagamentos em π e pontos",
        p: "O roteiro premium de um destino é liberado por π 1.5. O pagamento ocorre via Pi Network e o App só libera após confirmar aprovação e conclusão no servidor. Conteúdo digital liberado em geral não é reembolsável; em caso de cobrança duplicada ou erro, escreva para o e-mail abaixo. Pontos de check-in (20P) e a liberação por 50P não têm valor em dinheiro e valem só no App.",
      },
      {
        h: "4. Links externos",
        p: "O App leva a voos, hospedagens, mapas e táxis. Reservas, pagamentos e uso seguem os termos desses serviços; o App não é parte dessas transações.",
      },
      {
        h: "5. Uso proibido",
        p: "Não acesse com automação excessiva, não copie, venda ou altere dados sem permissão nem atrapalhe outros usuários.",
      },
      {
        h: "6. Propriedade intelectual",
        p: "Telas, textos e estrutura pertencem ao operador. As fotos seguem as licenças do Wikimedia Commons e são creditadas na tela de créditos.",
      },
      {
        h: "7. Responsabilidade e lei",
        p: "Não respondemos por interrupções por causas fora do nosso controle, como desastres, falhas de rede ou de terceiros. Estes termos seguem as leis da República da Coreia e os litígios correm no foro do operador.",
      },
    ],
    bizTitle: "Informações do responsável",
    labels: { company: "Empresa", regNo: "Nº de registro", contact: "Contato", app: "App" },
  },
  vi: {
    title: "Điều khoản dịch vụ",
    updated: UPDATED.vi,
    intro: "Vui lòng đọc các điều khoản này trước khi dùng World Travel. Dùng ứng dụng nghĩa là bạn đồng ý.",
    sections: [
      {
        h: "1. Dịch vụ",
        p: "Ứng dụng gợi ý điểm đến trong và ngoài Hàn Quốc, chỉ đường bằng phương tiện công cộng, ô tô và taxi, chỗ ở và món ăn gần đó, danh sách hành lý theo quốc gia và lịch trình 3 ngày kèm chi phí dự kiến cho nơi bạn tìm, bằng 12 ngôn ngữ.",
      },
      {
        h: "2. Thông tin ước tính",
        p: "Khoảng cách, thời gian, giá vé, giá phòng và lịch trình là ước tính từ dữ liệu công khai và tính toán khoảng cách, có thể khác thực tế. Hãy xác nhận với hãng bay, chỗ ở hoặc bản đồ trước khi đặt hay lên đường. Ứng dụng không chịu trách nhiệm cho thiệt hại do chênh lệch này.",
      },
      {
        h: "3. Thanh toán π và điểm",
        p: "Lịch trình cao cấp cho một điểm đến mở với π 1.5. Thanh toán qua Pi Network và ứng dụng chỉ mở sau khi máy chủ xác nhận phê duyệt và hoàn tất. Nội dung số đã mở thường không hoàn tiền; nếu bị trừ hai lần hoặc có lỗi, hãy gửi email bên dưới. Điểm điểm danh (20P) và mở bằng 50P không có giá trị tiền mặt và chỉ dùng trong ứng dụng.",
      },
      {
        h: "4. Liên kết ngoài",
        p: "Ứng dụng liên kết tới vé máy bay, chỗ ở, bản đồ và taxi. Việc đặt, thanh toán và sử dụng theo điều khoản của các dịch vụ đó; ứng dụng không phải bên của giao dịch.",
      },
      {
        h: "5. Hành vi bị cấm",
        p: "Không truy cập tự động quá mức, không sao chép, bán hay sửa dữ liệu khi chưa được phép, không cản trở người dùng khác.",
      },
      {
        h: "6. Sở hữu trí tuệ",
        p: "Màn hình, câu chữ và cấu trúc thuộc về đơn vị vận hành. Ảnh điểm đến theo giấy phép Wikimedia Commons và được ghi nguồn ở màn hình nguồn ảnh·dữ liệu.",
      },
      {
        h: "7. Giới hạn trách nhiệm và luật áp dụng",
        p: "Chúng tôi không chịu trách nhiệm cho gián đoạn do thiên tai, lỗi mạng hoặc sự cố của bên thứ ba. Điều khoản này theo pháp luật Hàn Quốc; tranh chấp do tòa án nơi đơn vị vận hành giải quyết.",
      },
    ],
    bizTitle: "Thông tin đơn vị vận hành",
    labels: { company: "Công ty", regNo: "Mã số đăng ký", contact: "Liên hệ", app: "Ứng dụng" },
  },
  th: {
    title: "ข้อกำหนดการให้บริการ",
    updated: UPDATED.th,
    intro: "โปรดอ่านข้อกำหนดนี้ก่อนใช้ World Travel การใช้งานถือว่าคุณยอมรับข้อกำหนดนี้",
    sections: [
      {
        h: "1. บริการ",
        p: "แอปเสนอจุดหมายในเกาหลีและต่างประเทศ เส้นทางรถสาธารณะ รถยนต์ และแท็กซี่ ที่พักและอาหารใกล้เคียง รายการเตรียมของตามประเทศ และแพลน 3 วันพร้อมงบประมาณโดยประมาณสำหรับสถานที่ที่ค้นหา ใน 12 ภาษา",
      },
      {
        h: "2. ข้อจำกัดของข้อมูลประมาณ",
        p: "ระยะทาง เวลา ค่าโดยสาร ราคาที่พัก และแพลนเป็นค่าประมาณจากข้อมูลสาธารณะและการคำนวณระยะทาง อาจต่างจากจริง โปรดตรวจสอบกับสายการบิน ที่พัก หรือแผนที่ก่อนจองหรือเดินทาง แอปไม่รับผิดชอบต่อความเสียหายจากความต่างนี้",
      },
      {
        h: "3. การชำระเงิน π และคะแนน",
        p: "แพลนพรีเมียมของหนึ่งจุดหมายเปิดด้วย π 1.5 การชำระเงินทำผ่าน Pi Network และแอปจะเปิดก็ต่อเมื่อเซิร์ฟเวอร์ยืนยันการอนุมัติและเสร็จสิ้นแล้ว เนื้อหาดิจิทัลที่เปิดแล้วโดยปกติไม่คืนเงิน หากถูกเรียกเก็บซ้ำหรือมีข้อผิดพลาด โปรดอีเมลด้านล่าง คะแนนเช็กอิน (20P) และการเปิดด้วย 50P ไม่มีมูลค่าเป็นเงินและใช้ได้ในแอปเท่านั้น",
      },
      {
        h: "4. ลิงก์ภายนอก",
        p: "แอปมีลิงก์ไปยังตั๋วเครื่องบิน ที่พัก แผนที่ และแท็กซี่ การจอง การชำระเงิน และการใช้เป็นไปตามข้อกำหนดของผู้ให้บริการนั้น แอปไม่ใช่คู่สัญญา",
      },
      {
        h: "5. การใช้งานต้องห้าม",
        p: "ห้ามเข้าถึงด้วยระบบอัตโนมัติมากเกินไป ห้ามคัดลอก ขาย หรือแก้ไขข้อมูลโดยไม่ได้รับอนุญาต และห้ามขัดขวางผู้ใช้รายอื่น",
      },
      {
        h: "6. ทรัพย์สินทางปัญญา",
        p: "หน้าจอ ข้อความ และโครงสร้างเป็นของผู้ให้บริการ ภาพจุดหมายใช้ตามสัญญาอนุญาตของ Wikimedia Commons และแสดงแหล่งที่มาในหน้าแหล่งภาพ·ข้อมูล",
      },
      {
        h: "7. ขอบเขตความรับผิดและกฎหมาย",
        p: "เราไม่รับผิดชอบต่อการหยุดชะงักจากภัยพิบัติ เครือข่ายขัดข้อง หรือบริการภายนอกล่ม ข้อกำหนดนี้ใช้กฎหมายเกาหลีใต้ และข้อพิพาทอยู่ในเขตอำนาจศาลของผู้ให้บริการ",
      },
    ],
    bizTitle: "ข้อมูลผู้ประกอบการ",
    labels: { company: "บริษัท", regNo: "เลขทะเบียน", contact: "ติดต่อ", app: "แอป" },
  },
  id: {
    title: "Ketentuan Layanan",
    updated: UPDATED.id,
    intro: "Baca ketentuan ini sebelum memakai World Travel. Memakai Aplikasi berarti menyetujuinya.",
    sections: [
      {
        h: "1. Layanan",
        p: "Aplikasi memberi saran destinasi di Korea dan luar negeri, rute transportasi umum, mobil dan taksi, penginapan dan makanan sekitar, daftar bawaan per negara, serta rencana 3 hari dengan perkiraan biaya untuk tempat yang dicari, dalam 12 bahasa.",
      },
      {
        h: "2. Perkiraan",
        p: "Jarak, waktu, tarif, harga penginapan dan rencana adalah perkiraan dari data publik dan perhitungan jarak dan bisa berbeda dari kenyataan. Konfirmasi ke maskapai, penginapan, atau peta sebelum memesan. Aplikasi tidak bertanggung jawab atas kerugian akibat selisih tersebut.",
      },
      {
        h: "3. Pembayaran π dan poin",
        p: "Rencana premium satu destinasi terbuka dengan π 1.5. Pembayaran lewat Pi Network dan Aplikasi hanya membuka setelah server mengonfirmasi persetujuan dan penyelesaian. Konten digital yang terbuka umumnya tidak dapat dikembalikan; bila terjadi tagihan ganda atau kesalahan, kirim email di bawah. Poin check-in (20P) dan buka dengan 50P tidak bernilai uang dan hanya berlaku di Aplikasi.",
      },
      {
        h: "4. Tautan eksternal",
        p: "Aplikasi menautkan tiket, penginapan, peta dan taksi. Pemesanan, pembayaran, dan penggunaannya mengikuti ketentuan layanan tersebut; Aplikasi bukan pihak dalam transaksi itu.",
      },
      {
        h: "5. Larangan",
        p: "Jangan mengakses dengan otomasi berlebihan, menyalin, menjual, atau mengubah data tanpa izin, atau mengganggu pengguna lain.",
      },
      {
        h: "6. Kekayaan intelektual",
        p: "Layar, teks, dan struktur milik penyelenggara. Foto destinasi mengikuti lisensi Wikimedia Commons dan dicantumkan di layar kredit.",
      },
      {
        h: "7. Batas tanggung jawab dan hukum",
        p: "Kami tidak bertanggung jawab atas gangguan akibat bencana, gangguan jaringan, atau layanan pihak ketiga. Ketentuan ini tunduk pada hukum Republik Korea dan sengketa diselesaikan di pengadilan domisili penyelenggara.",
      },
    ],
    bizTitle: "Informasi penyelenggara",
    labels: { company: "Perusahaan", regNo: "No. registrasi", contact: "Kontak", app: "Aplikasi" },
  },
  ru: {
    title: "Условия использования",
    updated: UPDATED.ru,
    intro: "Пожалуйста, прочитайте условия перед использованием World Travel. Использование означает согласие с ними.",
    sections: [
      {
        h: "1. Сервис",
        p: "Приложение предлагает направления в Корее и за рубежом, маршруты на общественном транспорте, автомобиле и такси, жильё и еду рядом, списки вещей по странам и план на 3 дня с ориентировочным бюджетом для найденного места — на 12 языках.",
      },
      {
        h: "2. Ограничения оценок",
        p: "Расстояния, время, тарифы, цены на жильё и планы — оценки на основе открытых данных и расчётов и могут отличаться от реальности. Проверяйте у авиакомпании, отеля или на карте перед бронированием. Приложение не отвечает за убытки из-за таких расхождений.",
      },
      {
        h: "3. Платежи в π и баллы",
        p: "Премиум-план одного направления открывается за π 1.5. Оплата идёт через Pi Network, и Приложение открывает доступ только после подтверждения одобрения и завершения на сервере. Открытый цифровой контент обычно не возвращается; при двойном списании или ошибке напишите на почту ниже. Баллы за вход (20P) и открытие за 50P не имеют денежной стоимости и работают только в Приложении.",
      },
      {
        h: "4. Внешние ссылки",
        p: "Приложение ссылается на билеты, жильё, карты и такси. Их бронирование, оплата и использование регулируются их условиями; Приложение не является участником этих сделок.",
      },
      {
        h: "5. Запрещённые действия",
        p: "Не используйте чрезмерную автоматизацию, не копируйте, не продавайте и не изменяйте данные без разрешения, не мешайте другим пользователям.",
      },
      {
        h: "6. Интеллектуальная собственность",
        p: "Экраны, тексты и структура принадлежат оператору. Фотографии направлений используются по лицензиям Wikimedia Commons и указаны на экране источников.",
      },
      {
        h: "7. Ответственность и право",
        p: "Мы не отвечаем за перебои из-за стихийных бедствий, сбоев сети или сторонних сервисов. Условия регулируются законодательством Республики Корея, споры рассматривает суд по месту оператора.",
      },
    ],
    bizTitle: "Сведения об операторе",
    labels: { company: "Компания", regNo: "Регистрационный номер", contact: "Контакт", app: "Приложение" },
  },
};
