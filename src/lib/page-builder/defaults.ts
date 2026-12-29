// Built-in layouts: the owner's approved design. Keep the arrangement as it is;
// nothing changes until the owner publishes an edit, and
// "Khôi phục mặc định" always returns to this design. Only type imports are
// used so the module also runs in the Node test runner.
import type { FieldValues, GlobalDocument, GlobalKey, LayoutDocument, LayoutKey, PageDocument, PageKey, Section, SectionType } from "./schema";

const pillarCards = [
  { icon: "sun", title: "Năng lượng tái tạo", subtitle: "Renewable Energy", description: "Tư vấn, thiết kế, xây dựng, cung cấp sản phẩm và đầu tư dự án năng lượng tái tạo.", href: "/giai-phap/dien-mat-troi-mai-nha" },
  { icon: "bolt", title: "Hệ thống cơ điện", subtitle: "M&E", description: "Tư vấn, thiết kế, xây dựng và cung cấp hệ thống HVAC, điện.", href: "/giai-phap/co-dien" },
  { icon: "server", title: "Công nghệ thông tin", subtitle: "IT", description: "Tư vấn, thiết kế, xây dựng và cung cấp thiết bị công nghệ thông tin.", href: "/giai-phap/cong-nghe-thong-tin" }
];

function card(title: string, description: string, icon = ""): FieldValues {
  return { icon, title, subtitle: "", description, href: "" };
}

const processCards = [
  card("Khảo sát", "Đo mái, kiểm tra kết cấu, hướng nắng, bóng che và đọc hóa đơn điện của bạn."),
  card("Thiết kế và báo giá", "Chốt công suất, sơ đồ lắp đặt, danh mục thiết bị có mã rõ ràng và chi phí từng phần."),
  card("Thi công", "Đội kỹ thuật của TIS lắp khung, tấm pin, inverter và tủ điện tại công trình."),
  card("Nghiệm thu", "Đo kiểm, chạy thử, hướng dẫn theo dõi sản lượng và bàn giao hồ sơ thiết bị."),
  card("Hỗ trợ vận hành", "Tiếp nhận sự cố qua hotline và hướng dẫn kiểm tra từng bước.")
];

const surplusAnswer = "Có. Theo Nghị định 243/2026/NĐ-CP, sản lượng điện dư được bán theo thỏa thuận với bên mua, thông thường không vượt quá 50% sản lượng điện phát của hệ thống. Trước đó, mức trần theo Nghị định 58/2025/NĐ-CP là 20%.\n\nNghị định cũng cho phép hai bên thỏa thuận tỷ lệ cao hơn đến hết năm 2030 nếu lưới điện khu vực đáp ứng được. Tóm tắt: https://vneconomy.vn/nang-ty-le-ban-dien-mat-troi-mai-nha-du-len-50-san-luong.htm. Hãy kiểm tra điều kiện đấu nối với điện lực địa phương trước khi lắp.";
const yieldAnswer = "Tại Hà Nội, sản lượng lý thuyết khoảng 912 kWh mỗi năm cho 1 kWp, theo số liệu EVN công bố năm 2026. Hệ 10 kWp vì vậy tạo ra khoảng 9.100 kWh mỗi năm. Các tỉnh miền núi Tây Bắc và miền Nam có mức cao hơn.\n\nSản lượng thực tế thay đổi theo hướng mái, độ nghiêng, bóng che và độ sạch của tấm pin. Nguồn: https://vietnamnet.vn/en/rooftop-solar-lam-dong-leads-vietnam-in-power-output-hanoi-trails-2552213.html";

export const DEFAULT_MAP_URL = "https://maps.google.com/maps/embed?origin=mfe&pb=!1m3!2m1!1zU-G7kSAyMiwgbmfDtSAzMTgvODAsIHBo4buRIE5n4buNYyBUcsOsLCBwaMaw4budbmcgTG9uZyBCacOqbiwgSMOgIE7hu5lp!6i15";

const GLOBAL_DEFAULTS: Record<GlobalKey, GlobalDocument> = {
  theme: { data: { accent: "#fdc800", radius: "normal" } },
  header: {
    data: {
      logo: "/brand/tis-logo-v2.png",
      logoAlt: "TIS",
      nav: [
        { label: "Trang chủ", href: "/", hidden: false },
        { label: "Giới thiệu", href: "/about", hidden: false },
        { label: "Sản phẩm", href: "/products", hidden: false },
        { label: "Dự án", href: "/projects", hidden: false },
        { label: "Hỗ trợ kỹ thuật", href: "/news", hidden: false },
        { label: "Liên hệ", href: "/contact", hidden: false }
      ],
      showHotline: true,
      showThemeToggle: true,
      showCta: true,
      ctaLabel: "Liên hệ",
      ctaHref: "/contact"
    }
  },
  footer: {
    data: {
      description: "",
      showAddress: true,
      showContacts: true,
      showMap: true,
      mapUrl: DEFAULT_MAP_URL,
      copyright: "© {year} Công ty TIS. MST 0106229287. Chất lượng - Uy tín - Hiệu quả."
    }
  }
};

function section(id: string, type: SectionType, variant: string, data: FieldValues, options: Partial<Pick<Section, "tone" | "spacing" | "hidden">> = {}): Section {
  return { id, type, variant, hidden: options.hidden ?? false, tone: options.tone ?? "default", spacing: options.spacing ?? "normal", data };
}

// The closing block of the home page, reused at the end of the solution pages.
const contactNote = (title: string, description: string): Section => section("contact", "cta", "image", {
  label: "Liên hệ tư vấn",
  eyebrow: "Bước tiếp theo",
  title,
  description,
  image: "/images/projects/bess_facility.jpg",
  showHotline: true,
  hotlineLabel: "Hotline tư vấn",
  hotlineNote: "Trao đổi trực tiếp để bắt đầu từ đúng bài toán của công trình.",
  buttonLabel: "Gửi yêu cầu trực tuyến",
  buttonHref: "/contact"
});

const PAGE_DEFAULTS: Record<PageKey, PageDocument> = {
  home: {
    sections: [
      section("hero", "hero", "full-image", {
        eyebrow: "Giải pháp toàn diện",
        title: "Điện mặt trời, Cơ điện và CNTT",
        description: "Công ty TIS tư vấn, thiết kế và thi công giải pháp cho công trình tại Việt Nam từ năm 2013. Bền vững, tối ưu và chuyên nghiệp.",
        image: "/images/projects/hero_dien_mat_troi.jpg",
        imageAlt: "Hệ thống điện mặt trời",
        overlay: "medium",
        primaryLabel: "Liên hệ ngay",
        primaryHref: "/contact",
        secondaryLabel: "",
        secondaryHref: ""
      }),
      section("features", "cards", "cards", {
        title: "Ba lĩnh vực cốt lõi",
        description: "Công ty TIS hoạt động trên ba trụ cột chính, kết hợp công nghệ hiện đại và kinh nghiệm thi công thực tế.",
        columns: "3",
        items: pillarCards.map((card) => ({ ...card, subtitle: "" }))
      }, { tone: "muted", spacing: "tall" }),
      section("numbers", "stats", "band", {
        title: "Công ty TIS qua con số",
        description: "",
        items: [
          { value: "12+", label: "Năm hoạt động" },
          { value: "50+", label: "Nhân sự" },
          { value: "33 tỷ+", label: "Giá trị dự án" },
          { value: "12", label: "Đối tác thiết bị" }
        ]
      }, { tone: "dark", spacing: "tall" }),
      contactNote("Bắt đầu từ một cuộc trao đổi", "Chia sẻ loại công trình và nhu cầu sử dụng. Đội ngũ Công ty TIS sẽ giúp bạn xác định giải pháp phù hợp nhất, tối ưu chi phí và hiệu năng.")
    ]
  },
  about: {
    sections: [
      section("intro", "pageHeader", "metrics-side", {
        eyebrow: "// Hồ sơ năng lực",
        title: "Về Công ty TIS",
        description: "Công ty TIS hoạt động từ năm 2013 trong lĩnh vực CNTT, cơ điện và năng lượng tái tạo. Chúng tôi tư vấn, thiết kế và thi công giải pháp phù hợp với từng công trình.",
        signature: "TIS / 2013 — hiện tại",
        metricsIntro: "Thông tin nổi bật",
        metrics: [
          { label: "Năm thành lập", value: "2013", detail: "Nền tảng đồng hành lâu dài" },
          { label: "Lĩnh vực cốt lõi", value: "03", detail: "CNTT · Cơ điện · Năng\u00A0lượng" },
          { label: "Nhân sự chuyên môn", value: "50+", detail: "Kỹ sư và kỹ thuật viên" }
        ]
      }),
      section("company", "companyInfo", "with-aside", {
        title: "Thông tin doanh nghiệp",
        asideTitle: "Ba lĩnh vực chính",
        asideItems: pillarCards.map(({ title, subtitle, description }) => ({ title, subtitle, description }))
      }),
      section("vision-mission", "columns", "panels", {
        title: "",
        items: [
          { icon: "eye", title: "Tầm nhìn", body: "Công ty TIS hướng tới trở thành doanh nghiệp Việt Nam hàng đầu trong lĩnh vực CNTT, cơ điện lạnh và năng lượng tái tạo, tiên phong trong công cuộc chuyển đổi số quốc gia, xây dựng giải pháp hiện đại và thân thiện với môi trường, góp phần đưa Việt Nam đạt chuẩn khu vực và quốc tế." },
          { icon: "target", title: "Sứ mệnh", body: "Công ty TIS cam kết cung cấp giải pháp toàn diện, kết hợp công nghệ tiên tiến với dịch vụ chuyên nghiệp. Không chỉ tư vấn, thiết kế, xây dựng và cung cấp thiết bị mà còn đồng hành cùng khách hàng trong toàn bộ vòng đời dự án, tối ưu hóa hiệu quả đầu tư, nâng cao năng lực cạnh tranh và hỗ trợ xây dựng xã hội xanh, thông minh, bền vững." }
        ]
      }),
      section("values", "cards", "icon-grid", {
        title: "Giá trị cốt lõi",
        description: "",
        columns: "4",
        items: [
          { icon: "bulb", title: "Đổi mới sáng tạo", subtitle: "Innovation", description: "", href: "" },
          { icon: "diamond", title: "Chất lượng vượt trội", subtitle: "Superior Quality", description: "", href: "" },
          { icon: "handshake", title: "Hợp tác bền vững", subtitle: "Sustainable Partnership", description: "", href: "" },
          { icon: "heart", title: "Trách nhiệm xã hội", subtitle: "Social Responsibility", description: "", href: "" }
        ]
      }),
      section("team", "team", "default", {
        title: "Đội ngũ",
        stats: [
          { value: "50+", label: "Nhân sự" },
          { value: "15", label: "Kỹ sư" },
          { value: "30+", label: "Kỹ thuật viên" }
        ],
        departmentsTitle: "Cơ cấu phòng ban",
        departments: [
          { name: "Ban lãnh đạo", count: "2" },
          { name: "Kinh doanh", count: "4" },
          { name: "Tài chính", count: "3" },
          { name: "Kỹ sư", count: "12" },
          { name: "Đội thi công", count: "35" }
        ]
      }),
      section("services", "checklist", "panel", {
        title: "Các lĩnh vực dịch vụ",
        description: "",
        items: [
          "Tư vấn, thiết kế, xây dựng và cung cấp thiết bị CNTT",
          "Tư vấn, thiết kế, xây dựng và cung cấp hệ thống HVAC",
          "Tư vấn chuyển đổi số",
          "Tư vấn, thiết kế, xây dựng công trình điện",
          "Tư vấn, thiết kế, xây dựng và cung cấp sản phẩm điện mặt trời",
          "Đầu tư, hợp tác đầu tư và chuyển giao công nghệ năng lượng tái tạo"
        ]
      })
    ]
  },
  solutions: {
    sections: [
      section("intro", "pageHeader", "simple", {
        eyebrow: "// Giải pháp", title: "Giải pháp cho công trình",
        description: "TIS tư vấn, thiết kế và thi công ba nhóm hệ thống: điện mặt trời mái nhà, công nghệ thông tin và cơ điện.",
        signature: "", metricsIntro: "", metrics: []
      }),
      section("solutions", "cards", "cards", { title: "Ba nhóm giải pháp", description: "", columns: "3", items: pillarCards.map((item) => ({ ...item, subtitle: "" })) }),
      section("process", "cards", "numbered", { title: "Cách TIS triển khai một công trình", description: "", columns: "4", items: processCards }, { tone: "muted" }),
      contactNote("Chưa rõ công trình cần hệ thống nào?", "Mô tả ngắn hiện trạng, kỹ thuật viên sẽ gợi ý phần cần làm trước.")
    ]
  },
  solar: {
    sections: [
      section("intro", "pageHeader", "simple", {
        eyebrow: "// Giải pháp", title: "Lắp đặt điện mặt trời mái nhà",
        description: "TIS khảo sát, thiết kế và thi công trọn gói hệ thống điện mặt trời mái nhà tự dùng, có thể kèm pin lưu trữ, cho hộ gia đình, chợ và nhà xưởng.",
        signature: "", metricsIntro: "", metrics: []
      }),
      section("fit", "imageText", "image-right", {
        eyebrow: "", title: "Khi nào nên lắp điện mặt trời mái nhà?",
        body: "Hệ thống có lợi nhất khi bạn dùng nhiều điện vào ban ngày, vì điện tạo ra được dùng ngay tại chỗ. Chợ, cửa hàng, văn phòng và nhà xưởng thường phù hợp hơn cả.\n\nMái cần đủ chắc để đỡ khung và tấm pin, ít bóng che trong khoảng 9 giờ đến 15 giờ. Nếu gia đình chủ yếu dùng điện buổi tối, nên tính thêm pin lưu trữ.",
        image: "/images/projects/nga_tu_dau/2.jpg",
        imageAlt: "Tấm pin mặt trời lắp trên khung nâng tại Chợ đầu mối Ngã Tư Dâu, Bắc Ninh",
        primaryLabel: "Xem dự án đã lắp", primaryHref: "/projects"
      }),
      section("types", "cards", "cards", {
        title: "Nên chọn hệ hòa lưới, hybrid hay độc lập?", description: "", columns: "3",
        items: [
          card("Hòa lưới", "Tấm pin và inverter chạy song song với điện lưới, chi phí đầu tư thấp nhất. Khi mất điện lưới, hệ thống cũng ngừng phát.", "plug"),
          card("Hybrid có lưu trữ", "Thêm inverter hybrid và pin lithium để dùng điện mặt trời vào buổi tối và duy trì tải ưu tiên khi mất điện.", "battery"),
          card("Độc lập", "Dành cho nơi chưa có điện lưới. Cần tính đủ pin lưu trữ cho những ngày ít nắng.", "sun")
        ]
      }, { tone: "muted" }),
      section("scope", "checklist", "two-column", {
        title: "Một hệ thống trọn gói gồm những gì?", description: "",
        items: [
          "Khảo sát mái, bóng che và phụ tải", "Bản vẽ bố trí tấm pin và sơ đồ điện",
          "Tấm pin, inverter và khung lắp đặt", "Tủ điện, thiết bị đóng cắt và chống sét lan truyền",
          "Pin lưu trữ khi cần", "Lắp đặt, đo kiểm và chạy thử",
          "Cài đặt ứng dụng theo dõi sản lượng", "Hồ sơ thiết bị khi bàn giao"
        ]
      }),
      section("process", "cards", "numbered", { title: "Quy trình triển khai", description: "", columns: "4", items: processCards }, { tone: "muted" }),
      section("questions", "faq", "default", {
        title: "Hỏi đáp về điện mặt trời mái nhà", description: "",
        items: [
          { question: "Nên lắp bao nhiêu kWp?", answer: "Lấy điện năng dùng ban ngày trong một năm chia cho sản lượng của 1 kWp. Ví dụ tại Hà Nội, gia đình dùng khoảng 3.600 kWh ban ngày mỗi năm thì cần khoảng 4 kWp.\n\nCông suất cuối cùng còn phụ thuộc diện tích mái và khả năng chịu tải, nên cần khảo sát trước khi chốt." },
          { question: "Hệ thống tạo ra bao nhiêu điện mỗi năm?", answer: yieldAnswer },
          { question: "Mất điện lưới thì điện mặt trời còn dùng được không?", answer: "Hệ hòa lưới thông thường sẽ tự ngắt khi mất điện lưới để bảo đảm an toàn cho người sửa lưới. Muốn có điện dự phòng, bạn cần inverter hybrid và pin lưu trữ." },
          { question: "Có được bán điện dư không?", answer: surplusAnswer },
          { question: "Bảo trì hệ thống như thế nào?", answer: "Việc chính là giữ mặt pin sạch, theo dõi sản lượng và kiểm tra đầu nối, tủ điện định kỳ. Không tự mở inverter hoặc tháo giắc DC khi hệ thống đang có nắng." },
          { question: "Cần chuẩn bị gì trước buổi khảo sát?", answer: "Hóa đơn điện vài tháng gần nhất, ảnh hoặc bản vẽ mái, danh sách thiết bị cần ưu tiên và vị trí dự kiến đặt inverter." }
        ]
      }),
      contactNote("Nhận phương án cho mái của bạn", "Gửi ảnh mái và hóa đơn điện, kỹ thuật viên sẽ gọi lại.")
    ]
  },
  it: {
    sections: [
      section("intro", "pageHeader", "simple", {
        eyebrow: "// Giải pháp", title: "Hạ tầng công nghệ thông tin",
        description: "TIS thiết kế và lắp đặt mạng, thoại, âm thanh, camera và thiết bị một cửa điện tử cho cơ quan nhà nước, trường học và tòa nhà.",
        signature: "", metricsIntro: "", metrics: []
      }),
      section("one-stop", "imageText", "image-left", {
        eyebrow: "", title: "Hợp đồng lớn nhất: một cửa điện tử tại Lào Cai",
        body: "TIS trang bị thiết bị một cửa điện tử cho các xã thuộc Bắc Hà, Si Ma Cai, Mường Khương và Bát Xát. Giá trị hợp đồng khoảng 22,2 tỷ đồng, ký tháng 10 năm 2023.\n\nTrước đó, TIS đã lắp hệ thống camera cho Trường Đại học Y tế Công cộng (2017) và mạng, thoại, âm thanh cho tòa nhà AZ Lâm Viên (2020) tại Hà Nội.",
        image: "/images/projects/1_cua_truc_tuyen/2.jpg",
        imageAlt: "Quầy tiếp nhận hồ sơ với máy tính và máy quét tại Lào Cai",
        primaryLabel: "Xem dự án", primaryHref: "/projects"
      }),
      section("scope", "checklist", "two-column", {
        title: "TIS nhận những phần việc nào?", description: "",
        items: [
          "Mạng LAN, Wi-Fi và cáp quang trong tòa nhà", "Tổng đài và điện thoại nội bộ",
          "Âm thanh thông báo", "Camera an ninh",
          "Thiết bị một cửa điện tử", "Máy tính, máy chủ và thiết bị văn phòng",
          "Tư vấn chuyển đổi số"
        ]
      }, { tone: "muted" }),
      section("questions", "faq", "default", {
        title: "Hỏi đáp về hạ tầng CNTT", description: "",
        items: [
          { question: "Khảo sát mạng cho tòa nhà cần thông tin gì?", answer: "Mặt bằng từng tầng, số người dùng, số camera và điện thoại dự kiến, cùng vị trí đặt tủ mạng. Từ đó mới tính được số điểm mạng, số bộ phát Wi-Fi và loại cáp." },
          { question: "Wi-Fi yếu ở một số khu vực thì xử lý ra sao?", answer: "Trước hết kiểm tra vị trí đặt bộ phát và vật cản như tường bê tông, tủ kim loại. Nếu vùng phủ vẫn thiếu, nên thêm bộ phát nối dây về tủ mạng thay vì dùng bộ kích sóng.\n\nHướng dẫn từng bước: https://tissolar.vn/news/wifi-weak-coverage" },
          { question: "Có thể làm mạng và điện cùng lúc không?", answer: "Có. TIS có cả đội cơ điện và công nghệ thông tin, nên đường ống, máng cáp và tủ điện có thể thiết kế chung ngay từ đầu." }
        ]
      }),
      contactNote("Trao đổi về hệ thống mạng của bạn", "Gửi mặt bằng hoặc mô tả ngắn, kỹ thuật viên sẽ gọi lại.")
    ]
  },
  me: {
    sections: [
      section("intro", "pageHeader", "simple", {
        eyebrow: "// Giải pháp", title: "Thi công hệ thống cơ điện",
        description: "TIS thiết kế và thi công điện động lực, tủ điện và điều hòa trung tâm HVAC cho tòa nhà văn phòng, thương mại.",
        signature: "", metricsIntro: "", metrics: []
      }),
      section("project", "imageText", "image-right", {
        eyebrow: "", title: "Cơ điện và HVAC tại tòa nhà Hàng Bài, Hà Nội",
        body: "TIS thực hiện hệ thống cơ điện và điều hòa trung tâm cho tòa nhà văn phòng và thương mại Hàng Bài. Giá trị hợp đồng 4,5 tỷ đồng, ký tháng 12 năm 2024.\n\nẢnh bên là khu tủ điện và inverter TIS lắp tại Chợ đầu mối Ngã Tư Dâu, Bắc Ninh.",
        image: "/images/projects/nga_tu_dau/3.jpg",
        imageAlt: "Tủ điện, công tơ và inverter tại Chợ đầu mối Ngã Tư Dâu, Bắc Ninh",
        primaryLabel: "Xem dự án", primaryHref: "/projects"
      }),
      section("scope", "checklist", "two-column", {
        title: "Phạm vi công việc", description: "",
        items: [
          "Thiết kế hệ thống điện công trình", "Tủ điện phân phối và tủ điều khiển",
          "Đường dây, máng cáp và chiếu sáng", "Điều hòa trung tâm và thông gió",
          "Tiếp địa và chống sét lan truyền", "Đấu nối điện mặt trời vào hệ thống sẵn có"
        ]
      }, { tone: "muted" }),
      section("questions", "faq", "default", {
        title: "Hỏi đáp về cơ điện", description: "",
        items: [
          { question: "Hệ thống cơ điện M&E gồm những gì?", answer: "M&E là phần cơ khí và điện của công trình: cấp điện, chiếu sáng, điều hòa, thông gió, cấp thoát nước và điện nhẹ. TIS tập trung vào phần điện, tủ điện và điều hòa trung tâm." },
          { question: "Nên đưa điện mặt trời vào từ giai đoạn nào?", answer: "Tốt nhất là từ lúc thiết kế điện. Khi đó có thể chừa chỗ cho tủ điện, đường cáp từ mái và tính trước tải trọng mái, tránh đục phá về sau." },
          { question: "TIS cần gì để báo giá phần điện?", answer: "Bản vẽ mặt bằng, công suất thiết bị dự kiến và tiến độ công trình. Nếu chưa có bản vẽ, TIS khảo sát tại chỗ." }
        ]
      }),
      contactNote("Trao đổi về phần cơ điện của công trình", "Gửi bản vẽ hoặc mô tả ngắn, kỹ thuật viên sẽ gọi lại.")
    ]
  },
  products: {
    sections: [
      section("intro", "pageHeader", "metrics-side", {
        eyebrow: "// Danh mục sản phẩm",
        title: "Thiết bị điện mặt trời",
        description: "Tấm pin, inverter, pin lưu trữ và phụ kiện từ các hãng lớn, giúp bạn tìm đúng thiết bị theo từng nhóm ứng dụng.",
        signature: "TIS / PRODUCTS",
        metricsIntro: "Thống kê sản phẩm",
        metrics: [
          { label: "Phân loại sản phẩm", value: "04", detail: "Nhóm thiết bị chính" },
          { label: "Danh mục thiết bị", value: "150+", detail: "Inverter, Pin & Phụ kiện" },
          { label: "Hãng sản xuất", value: "10+", detail: "Đối tác thương hiệu uy tín" }
        ]
      }),
      section("catalog", "productCatalog", "comfortable", { showCategoryNav: true })
    ]
  },
  projects: {
    sections: [
      section("intro", "pageHeader", "metrics-side", {
        eyebrow: "// Công trình & Dự án",
        title: "Công trình cùng Công ty TIS",
        description: "Từ hệ thống CNTT cho cơ quan nhà nước đến điện mặt trời mái nhà cho doanh nghiệp, Công ty TIS đã thực hiện nhiều dự án tại Hà Nội, Bắc Ninh và Lào Cai.",
        signature: "TIS / PROJECTS",
        metricsIntro: "Thống kê dự án",
        metrics: [
          { label: "Tổng giá trị hợp đồng", value: "33 tỷ+", detail: "Của các dự án trong danh sách" },
          { label: "Lĩnh vực thực hiện", value: "03", detail: "CNTT · Cơ điện · Năng\u00A0lượng" },
          { label: "Khu vực triển khai", value: "03", detail: "Hà Nội · Bắc Ninh · Lào Cai" }
        ]
      }),
      section("projects", "projectsGrid", "two-columns", {})
    ]
  },
  contact: {
    sections: [
      section("contact", "contactForm", "default", {
        eyebrow: "// Kết nối với Công ty TIS",
        title: "Trao đổi cùng Công ty TIS",
        description: "Cho chúng tôi biết công trình hoặc nhóm thiết bị bạn đang quan tâm. Thông tin ban đầu càng rõ, tư vấn càng sát nhu cầu.",
        showLegalName: true,
        formEyebrow: "Kênh tiếp nhận",
        formTitle: "Bắt đầu từ thông tin thực tế",
        formDescription: "Bạn có thể nêu loại công trình, khu vực mái hoặc danh mục thiết bị đang cần tìm hiểu. Đó là đủ để cuộc trao đổi đầu tiên đi đúng trọng tâm."
      })
    ]
  }
};

export function defaultLayoutDocument(key: LayoutKey): LayoutDocument {
  const source = key in PAGE_DEFAULTS ? PAGE_DEFAULTS[key as PageKey] : GLOBAL_DEFAULTS[key as GlobalKey];
  return structuredClone(source);
}

// Starting content for a section added from the library: realistic sample
// text the owner replaces, so a new block never renders empty.
const TEMPLATES: Record<Exclude<SectionType, "productCatalog" | "projectsGrid" | "contactForm">, Omit<Section, "id">> = {
  hero: { type: "hero", variant: "split", hidden: false, tone: "default", spacing: "normal", data: { eyebrow: "Nhãn ngắn", title: "Tiêu đề nổi bật", description: "Một câu mô tả ngắn cho khách hàng.", image: "/images/projects/hero_dien_mat_troi.jpg", imageAlt: "", overlay: "medium", primaryLabel: "Liên hệ ngay", primaryHref: "/contact", secondaryLabel: "", secondaryHref: "" } },
  pageHeader: { type: "pageHeader", variant: "simple", hidden: false, tone: "default", spacing: "normal", data: { eyebrow: "// Nhãn", title: "Tiêu đề trang", description: "Mô tả ngắn.", signature: "", metricsIntro: "", metrics: [] } },
  cards: { type: "cards", variant: "cards", hidden: false, tone: "default", spacing: "normal", data: { title: "Tiêu đề khối", description: "", columns: "3", items: pillarCards.map((card) => ({ ...card, subtitle: "" })) } },
  stats: { type: "stats", variant: "panels", hidden: false, tone: "default", spacing: "normal", data: { title: "Con số nổi bật", description: "", items: [{ value: "10+", label: "Năm kinh nghiệm" }, { value: "100+", label: "Công trình" }, { value: "50+", label: "Nhân sự" }] } },
  text: { type: "text", variant: "panel", hidden: false, tone: "default", spacing: "normal", data: { eyebrow: "", title: "Tiêu đề", body: "Nội dung đoạn văn.", width: "narrow" } },
  columns: { type: "columns", variant: "panels", hidden: false, tone: "default", spacing: "normal", data: { title: "", items: [{ icon: "eye", title: "Cột thứ nhất", body: "Nội dung." }, { icon: "target", title: "Cột thứ hai", body: "Nội dung." }] } },
  checklist: { type: "checklist", variant: "panel", hidden: false, tone: "default", spacing: "normal", data: { title: "Danh sách", description: "", items: ["Dòng thứ nhất", "Dòng thứ hai"] } },
  imageText: { type: "imageText", variant: "image-right", hidden: false, tone: "default", spacing: "normal", data: { eyebrow: "", title: "Tiêu đề", body: "Nội dung giới thiệu.", image: "/images/projects/bess_facility.jpg", imageAlt: "", primaryLabel: "", primaryHref: "" } },
  cta: { type: "cta", variant: "band", hidden: false, tone: "default", spacing: "normal", data: { label: "", eyebrow: "Bước tiếp theo", title: "Bắt đầu từ một cuộc trao đổi", description: "Liên hệ để được tư vấn giải pháp phù hợp.", image: "", showHotline: true, hotlineLabel: "Hotline tư vấn", hotlineNote: "", buttonLabel: "Gửi yêu cầu", buttonHref: "/contact" } },
  companyInfo: { type: "companyInfo", variant: "info-only", hidden: false, tone: "default", spacing: "normal", data: { title: "Thông tin doanh nghiệp", asideTitle: "", asideItems: [] } },
  team: { type: "team", variant: "default", hidden: false, tone: "default", spacing: "normal", data: { title: "Đội ngũ", stats: [{ value: "50+", label: "Nhân sự" }], departmentsTitle: "", departments: [] } },
  partners: { type: "partners", variant: "grid", hidden: false, tone: "default", spacing: "normal", data: { title: "Đối tác thiết bị", description: "", logos: ["huawei", "jasolar", "solis", "deye", "jinkosolar", "fronius"] } },
  faq: { type: "faq", variant: "default", hidden: false, tone: "default", spacing: "normal", data: { title: "Câu hỏi thường gặp", description: "", items: [{ question: "Câu hỏi của khách hàng?", answer: "Câu trả lời ngắn, đi thẳng vào vấn đề." }] } }
};

export function sectionTemplate(type: SectionType, id: string): Section | null {
  const template = (TEMPLATES as Record<string, Omit<Section, "id">>)[type];
  return template ? { id, ...structuredClone(template) } : null;
}
