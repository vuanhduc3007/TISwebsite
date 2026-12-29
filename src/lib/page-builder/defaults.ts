// Built-in layouts: what visitors see until the owner publishes an edit, and
// what "Khôi phục mặc định" returns to. Only type imports are used so the
// module also runs in the Node test runner.
//
// Copy rules: every figure must be countable on this website or stated in the
// company profile. Regulations and measurements carry their source.
import type { FieldValues, GlobalDocument, GlobalKey, LayoutDocument, LayoutKey, PageDocument, PageKey, Section, SectionType } from "./schema";

export const DEFAULT_MAP_URL = "https://maps.google.com/maps/embed?origin=mfe&pb=!1m3!2m1!1zU-G7kSAyMiwgbmfDtSAzMTgvODAsIHBo4buRIE5n4buNYyBUcsOsLCBwaMaw4budbmcgTG9uZyBCacOqbiwgSMOgIE7hu5lp!6i15";

const GLOBAL_DEFAULTS: Record<GlobalKey, GlobalDocument> = {
  theme: { data: { accent: "#0b6b3a", button: "#fdc800", radius: "normal" } },
  header: {
    data: {
      logo: "/brand/tis-logo-v2.png",
      logoAlt: "TIS",
      nav: [
        { label: "Giải pháp", href: "/giai-phap", hidden: false },
        { label: "Sản phẩm", href: "/products", hidden: false },
        { label: "Dự án", href: "/projects", hidden: false },
        { label: "Hỗ trợ kỹ thuật", href: "/news", hidden: false },
        { label: "Giới thiệu", href: "/about", hidden: false }
      ],
      showHotline: true,
      showThemeToggle: true,
      showCta: true,
      ctaLabel: "Gửi yêu cầu",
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
      copyright: "© {year} Công ty TIS. Mã số thuế 0106229287."
    }
  }
};

function section(id: string, type: SectionType, variant: string, data: FieldValues, options: Partial<Pick<Section, "tone" | "spacing" | "hidden">> = {}): Section {
  return { id, type, variant, hidden: options.hidden ?? false, tone: options.tone ?? "default", spacing: options.spacing ?? "normal", data };
}

function card(title: string, description: string, extra: Partial<Record<"icon" | "subtitle" | "image" | "imageAlt" | "href", string>> = {}): FieldValues {
  return { icon: "", title, subtitle: "", description, image: "", imageAlt: "", href: "", ...extra };
}

const solutionCards = [
  card("Điện mặt trời mái nhà", "Khảo sát mái, thiết kế, cung cấp thiết bị và thi công trọn gói cho hộ gia đình, chợ, nhà xưởng. Có phương án kèm pin lưu trữ.", {
    icon: "sun", image: "/images/projects/cho_thuan_thanh/3.jpg",
    imageAlt: "Dàn pin mặt trời trên mái tôn tại Chợ Thuận Thành, Bắc Ninh", href: "/giai-phap/dien-mat-troi-mai-nha"
  }),
  card("Công nghệ thông tin", "Thiết bị một cửa điện tử, mạng, thoại, âm thanh và camera cho cơ quan và tòa nhà.", {
    icon: "server", image: "/images/projects/1_cua_truc_tuyen/1.jpg",
    imageAlt: "Quầy một cửa điện tử được trang bị máy tính tại Lào Cai", href: "/giai-phap/cong-nghe-thong-tin"
  }),
  card("Hệ thống cơ điện", "Điện động lực, tủ điện và điều hòa trung tâm HVAC cho tòa nhà.", {
    icon: "bolt", image: "/images/projects/nga_tu_dau/4.jpg",
    imageAlt: "Bên trong tủ điện do TIS lắp tại Chợ đầu mối Ngã Tư Dâu", href: "/giai-phap/co-dien"
  })
];

const processCards = [
  card("Khảo sát", "Đo mái, kiểm tra kết cấu, hướng nắng, bóng che và đọc hóa đơn điện của bạn."),
  card("Thiết kế và báo giá", "Chốt công suất, sơ đồ lắp đặt, danh mục thiết bị có mã rõ ràng và chi phí từng phần."),
  card("Thi công", "Đội kỹ thuật của TIS lắp khung, tấm pin, inverter và tủ điện tại công trình."),
  card("Nghiệm thu", "Đo kiểm, chạy thử, hướng dẫn theo dõi sản lượng và bàn giao hồ sơ thiết bị."),
  card("Hỗ trợ vận hành", "Tiếp nhận sự cố qua hotline và hướng dẫn kiểm tra từng bước.")
];

const surplusAnswer = "Có. Theo Nghị định 243/2026/NĐ-CP, sản lượng điện dư được bán theo thỏa thuận với bên mua, thông thường không vượt quá 50% sản lượng điện phát của hệ thống. Trước đó, mức trần theo Nghị định 58/2025/NĐ-CP là 20%.\n\nNghị định cũng cho phép hai bên thỏa thuận tỷ lệ cao hơn đến hết năm 2030 nếu lưới điện khu vực đáp ứng được. Tóm tắt: https://vneconomy.vn/nang-ty-le-ban-dien-mat-troi-mai-nha-du-len-50-san-luong.htm. Hãy kiểm tra điều kiện đấu nối với điện lực địa phương trước khi lắp.";
const yieldAnswer = "Tại Hà Nội, sản lượng lý thuyết khoảng 912 kWh mỗi năm cho 1 kWp, theo số liệu EVN công bố năm 2026. Hệ 10 kWp vì vậy tạo ra khoảng 9.100 kWh mỗi năm. Các tỉnh miền núi Tây Bắc và miền Nam có mức cao hơn.\n\nSản lượng thực tế thay đổi theo hướng mái, độ nghiêng, bóng che và độ sạch của tấm pin. Nguồn: https://vietnamnet.vn/en/rooftop-solar-lam-dong-leads-vietnam-in-power-output-hanoi-trails-2552213.html";

const contactBand = (title: string, description: string): Section => section("contact", "cta", "band", {
  label: "", eyebrow: "", title, description, image: "", showHotline: true,
  hotlineLabel: "Gọi hotline", hotlineNote: "", buttonLabel: "Gửi yêu cầu", buttonHref: "/contact"
});

const PAGE_DEFAULTS: Record<PageKey, PageDocument> = {
  home: {
    sections: [
      section("hero", "hero", "split", {
        eyebrow: "",
        title: "Điện mặt trời mái\u00A0nhà, thi công trọn\u00A0gói",
        description: "TIS khảo sát, thiết kế và lắp đặt hệ thống cho gia đình, chợ và nhà xưởng tại miền Bắc.",
        image: "/images/projects/nga_tu_dau/1.jpg",
        imageAlt: "Hệ thống điện mặt trời do TIS lắp trên mái Chợ đầu mối Ngã Tư Dâu, Bắc Ninh",
        overlay: "medium",
        primaryLabel: "Gửi yêu cầu",
        primaryHref: "/contact",
        secondaryLabel: "Xem dự án",
        secondaryHref: "/projects"
      }),
      section("numbers", "stats", "band", {
        title: "",
        description: "",
        items: [
          { value: "2013", label: "Năm thành lập" },
          { value: "15", label: "Kỹ sư" },
          { value: "Hơn 30", label: "Kỹ thuật viên" },
          { value: "33,4 tỷ", label: "Tổng giá trị 7 hợp đồng đang công bố" }
        ]
      }, { tone: "muted", spacing: "compact" }),
      section("projects", "featuredProjects", "default", {
        title: "Công trình đã thực hiện",
        description: "Ảnh chụp tại công trình. Mỗi dự án có tên khách hàng, địa điểm và giá trị hợp đồng.",
        pillar: "renewable",
        limit: "3",
        linkLabel: "Tất cả dự án",
        linkHref: "/projects"
      }),
      section("solutions", "cards", "showcase", {
        title: "TIS làm được gì cho công trình của bạn",
        description: "Điện mặt trời là mảng chính. Đội ngũ cơ điện và công nghệ thông tin giúp một công trình chỉ cần một đầu mối.",
        columns: "3",
        items: solutionCards
      }, { tone: "muted" }),
      section("process", "cards", "steps", {
        title: "Từ cuộc gọi đầu tiên đến khi có điện",
        description: "",
        columns: "4",
        items: processCards
      }),
      section("partners", "partners", "strip", {
        title: "Thiết bị từ các hãng",
        description: "",
        logos: ["huawei", "maxge", "jasolar", "solis", "deye", "cyberpower", "jinkosolar", "eve", "fronius", "sma", "luxpower", "gcl"]
      }, { spacing: "compact" }),
      section("questions", "faq", "default", {
        title: "Câu hỏi trước khi lắp điện mặt trời",
        description: "Chưa thấy câu hỏi của bạn? Gọi hotline để trao đổi trực tiếp với kỹ thuật.",
        items: [
          { question: "Lắp điện mặt trời mái nhà cần bao nhiêu diện tích?", answer: "Khoảng 4,5 m² mặt pin cho mỗi kWp, tính theo tấm pin trên 600 W rộng khoảng 2,7 m². Hệ 5 kWp cần khoảng 23 m², chưa gồm lối đi bảo trì và vùng bị bóng che." },
          { question: "Một hệ thống tạo ra bao nhiêu điện mỗi năm?", answer: yieldAnswer },
          { question: "Có được bán điện dư lên lưới không?", answer: surplusAnswer },
          { question: "Chi phí lắp đặt là bao nhiêu?", answer: "Chi phí phụ thuộc công suất, loại mái, thiết bị và việc có dùng pin lưu trữ hay không. TIS báo giá sau khi khảo sát, kèm danh mục thiết bị có mã cụ thể để bạn đối chiếu.\n\nĐể nhận ước tính nhanh, hãy chuẩn bị hóa đơn điện vài tháng gần nhất và ảnh chụp mái." }
        ]
      }, { tone: "muted" }),
      contactBand("Gửi ảnh mái và hóa đơn điện, nhận phương án sơ bộ", "Kỹ thuật viên sẽ gọi lại để hỏi thêm về mái và nhu cầu dùng điện.")
    ]
  },
  about: {
    sections: [
      section("intro", "pageHeader", "metrics-side", {
        eyebrow: "",
        title: "Về Công ty TIS",
        description: "TIS là công ty tư vấn, thiết kế và thi công điện mặt trời, cơ điện và công nghệ thông tin, thành lập năm 2013 tại Hà Nội.",
        signature: "",
        metricsIntro: "",
        metrics: [
          { label: "Năm thành lập", value: "2013", detail: "" },
          { label: "Kỹ sư", value: "15", detail: "" },
          { label: "Kỹ thuật viên", value: "Hơn 30", detail: "" }
        ]
      }),
      section("story", "imageText", "image-right", {
        eyebrow: "",
        title: "Một đội ngũ, từ bản vẽ đến khi bàn giao",
        body: "Các hợp đồng của TIS đi từ camera, mạng và thoại cho trường học, tòa nhà đến thiết bị một cửa điện tử, cơ điện và điện mặt trời mái nhà. Phần điện và phần mạng của một công trình vì vậy có thể gom về một đầu mối.\n\nKhách hàng của TIS gồm cơ quan nhà nước, trường học, tòa nhà văn phòng và các ban quản lý chợ tại Hà Nội, Bắc Ninh và Lào Cai.",
        image: "/images/projects/cho_kim_tan/2.jpg",
        imageAlt: "Xe cẩu đưa tấm pin lên mái Chợ Kim Tân, Lào Cai",
        primaryLabel: "Xem dự án",
        primaryHref: "/projects"
      }),
      section("vision-mission", "columns", "plain", {
        title: "",
        items: [
          { icon: "", title: "Tầm nhìn", body: "Trở thành doanh nghiệp Việt Nam hàng đầu trong lĩnh vực công nghệ thông tin, cơ điện lạnh và năng lượng tái tạo, xây dựng giải pháp hiện đại và thân thiện với môi trường." },
          { icon: "", title: "Sứ mệnh", body: "Cung cấp giải pháp kết hợp công nghệ tiên tiến với dịch vụ chuyên nghiệp, đồng hành cùng khách hàng trong toàn bộ vòng đời dự án và tối ưu hiệu quả đầu tư." }
        ]
      }, { tone: "muted" }),
      section("services", "checklist", "two-column", {
        title: "Lĩnh vực hoạt động",
        description: "",
        items: [
          "Tư vấn, thiết kế, thi công và cung cấp thiết bị điện mặt trời",
          "Đầu tư, hợp tác đầu tư và chuyển giao công nghệ năng lượng tái tạo",
          "Tư vấn, thiết kế, thi công công trình điện",
          "Tư vấn, thiết kế, thi công và cung cấp hệ thống HVAC",
          "Tư vấn, thiết kế, thi công và cung cấp thiết bị công nghệ thông tin",
          "Tư vấn chuyển đổi số"
        ]
      }),
      section("company", "companyInfo", "info-only", { title: "Thông tin doanh nghiệp", asideTitle: "", asideItems: [] }, { tone: "muted" }),
      contactBand("Cần hồ sơ năng lực hoặc báo giá?", "Gọi trực tiếp hoặc để lại số điện thoại, TIS sẽ liên hệ lại.")
    ]
  },
  solutions: {
    sections: [
      section("intro", "pageHeader", "simple", {
        eyebrow: "", title: "Giải pháp cho công trình",
        description: "TIS tư vấn, thiết kế và thi công ba nhóm hệ thống: điện mặt trời mái nhà, công nghệ thông tin và cơ điện.",
        signature: "", metricsIntro: "", metrics: []
      }),
      section("solutions", "cards", "showcase", { title: "", description: "", columns: "3", items: solutionCards }),
      section("process", "cards", "steps", { title: "Cách TIS triển khai một công trình", description: "", columns: "4", items: processCards }, { tone: "muted" }),
      contactBand("Chưa rõ công trình cần hệ thống nào?", "Mô tả ngắn hiện trạng, kỹ thuật viên sẽ gợi ý phần cần làm trước.")
    ]
  },
  solar: {
    sections: [
      section("intro", "pageHeader", "simple", {
        eyebrow: "", title: "Lắp đặt điện mặt trời mái nhà",
        description: "TIS khảo sát, thiết kế và thi công trọn gói hệ thống điện mặt trời mái nhà tự dùng, có thể kèm pin lưu trữ, cho hộ gia đình, chợ và nhà xưởng.",
        signature: "", metricsIntro: "", metrics: []
      }),
      section("fit", "imageText", "image-right", {
        eyebrow: "", title: "Khi nào nên lắp điện mặt trời mái nhà?",
        body: "Hệ thống có lợi nhất khi bạn dùng nhiều điện vào ban ngày, vì điện tạo ra được dùng ngay tại chỗ. Chợ, cửa hàng, văn phòng và nhà xưởng thường phù hợp hơn cả.\n\nMái cần đủ chắc để đỡ khung và tấm pin, ít bóng che trong khoảng 9 giờ đến 15 giờ. Nếu gia đình chủ yếu dùng điện buổi tối, nên tính thêm pin lưu trữ.",
        image: "/images/projects/nga_tu_dau/2.jpg",
        imageAlt: "Tấm pin mặt trời lắp trên khung nâng tại Chợ đầu mối Ngã Tư Dâu, Bắc Ninh",
        primaryLabel: "", primaryHref: ""
      }),
      section("types", "cards", "cards", {
        title: "Nên chọn hệ hòa lưới, hybrid hay độc lập?", description: "", columns: "3",
        items: [
          card("Hòa lưới", "Tấm pin và inverter chạy song song với điện lưới, chi phí đầu tư thấp nhất. Khi mất điện lưới, hệ thống cũng ngừng phát.", { icon: "plug" }),
          card("Hybrid có lưu trữ", "Thêm inverter hybrid và pin lithium để dùng điện mặt trời vào buổi tối và duy trì tải ưu tiên khi mất điện.", { icon: "battery" }),
          card("Độc lập", "Dành cho nơi chưa có điện lưới. Cần tính đủ pin lưu trữ cho những ngày ít nắng.", { icon: "sun" })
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
      section("projects", "featuredProjects", "default", {
        title: "Điện mặt trời TIS đã lắp",
        description: "Hai dự án tại Chợ Kim Tân và Chợ đầu mối Ngã Tư Dâu thực hiện theo hình thức hợp tác đầu tư.",
        pillar: "renewable", limit: "3", linkLabel: "Tất cả dự án", linkHref: "/projects"
      }),
      section("process", "cards", "steps", { title: "Quy trình triển khai", description: "", columns: "4", items: processCards }, { tone: "muted" }),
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
      contactBand("Nhận phương án cho mái của bạn", "Gửi ảnh mái và hóa đơn điện, kỹ thuật viên sẽ gọi lại.")
    ]
  },
  it: {
    sections: [
      section("intro", "pageHeader", "simple", {
        eyebrow: "", title: "Hạ tầng công nghệ thông tin",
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
      contactBand("Trao đổi về hệ thống mạng của bạn", "Gửi mặt bằng hoặc mô tả ngắn, kỹ thuật viên sẽ gọi lại.")
    ]
  },
  me: {
    sections: [
      section("intro", "pageHeader", "simple", {
        eyebrow: "", title: "Thi công hệ thống cơ điện",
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
      contactBand("Trao đổi về phần cơ điện của công trình", "Gửi bản vẽ hoặc mô tả ngắn, kỹ thuật viên sẽ gọi lại.")
    ]
  },
  products: {
    sections: [
      section("intro", "pageHeader", "simple", {
        eyebrow: "", title: "Thiết bị điện mặt trời",
        description: "Tấm pin, inverter, pin lưu trữ và phụ kiện. Lọc theo nhóm hoặc hãng, rồi gửi yêu cầu báo giá cho đúng mã bạn cần.",
        signature: "", metricsIntro: "", metrics: []
      }),
      section("catalog", "productCatalog", "comfortable", { showCategoryNav: true })
    ]
  },
  projects: {
    sections: [
      section("intro", "pageHeader", "simple", {
        eyebrow: "", title: "Dự án TIS đã thực hiện",
        description: "Điện mặt trời mái nhà, công nghệ thông tin và cơ điện tại Hà Nội, Bắc Ninh và Lào Cai, kèm giá trị và ngày ký hợp đồng.",
        signature: "", metricsIntro: "", metrics: []
      }),
      section("projects", "projectsGrid", "two-columns", {}),
      contactBand("Công trình của bạn tương tự?", "Mô tả ngắn quy mô và địa điểm, kỹ thuật viên sẽ gọi lại.")
    ]
  },
  contact: {
    sections: [
      section("contact", "contactForm", "default", {
        eyebrow: "", title: "Liên hệ Công ty TIS",
        description: "Gọi hotline để được trả lời ngay, hoặc để lại yêu cầu và kỹ thuật viên sẽ gọi lại.",
        showLegalName: true,
        formEyebrow: "", formTitle: "Gửi yêu cầu",
        formDescription: "Thông tin càng cụ thể, tư vấn càng sát: loại mái, địa điểm, tiền điện hằng tháng hoặc mã thiết bị."
      })
    ]
  }
};

export function defaultLayoutDocument(key: LayoutKey): LayoutDocument {
  const source = key in PAGE_DEFAULTS ? PAGE_DEFAULTS[key as PageKey] : GLOBAL_DEFAULTS[key as GlobalKey];
  return structuredClone(source);
}

// Starting content for a section added from the library: sample text the owner
// replaces, so a new block never renders empty.
const TEMPLATES: Record<Exclude<SectionType, "productCatalog" | "projectsGrid" | "contactForm">, Section> = {
  hero: section("t", "hero", "split", { eyebrow: "", title: "Tiêu đề nổi bật", description: "Một câu mô tả ngắn cho khách hàng.", image: "/images/projects/cho_thuan_thanh/3.jpg", imageAlt: "", overlay: "medium", primaryLabel: "Gửi yêu cầu", primaryHref: "/contact", secondaryLabel: "", secondaryHref: "" }),
  pageHeader: section("t", "pageHeader", "simple", { eyebrow: "", title: "Tiêu đề trang", description: "Mô tả ngắn.", signature: "", metricsIntro: "", metrics: [] }),
  cards: section("t", "cards", "cards", { title: "Tiêu đề khối", description: "", columns: "3", items: solutionCards.map((item) => ({ ...item, image: "", imageAlt: "" })) }),
  stats: section("t", "stats", "panels", { title: "Con số nổi bật", description: "", items: [{ value: "2013", label: "Năm thành lập" }, { value: "15", label: "Kỹ sư" }] }),
  text: section("t", "text", "plain", { eyebrow: "", title: "Tiêu đề", body: "Nội dung đoạn văn.", width: "narrow" }),
  columns: section("t", "columns", "panels", { title: "", items: [{ icon: "eye", title: "Cột thứ nhất", body: "Nội dung." }, { icon: "target", title: "Cột thứ hai", body: "Nội dung." }] }),
  checklist: section("t", "checklist", "panel", { title: "Danh sách", description: "", items: ["Dòng thứ nhất", "Dòng thứ hai"] }),
  imageText: section("t", "imageText", "image-right", { eyebrow: "", title: "Tiêu đề", body: "Nội dung giới thiệu.", image: "/images/projects/cho_kim_tan/4.jpg", imageAlt: "", primaryLabel: "", primaryHref: "" }),
  cta: contactBand("Bắt đầu từ một cuộc trao đổi", "Liên hệ để được tư vấn giải pháp phù hợp."),
  companyInfo: section("t", "companyInfo", "info-only", { title: "Thông tin doanh nghiệp", asideTitle: "", asideItems: [] }),
  team: section("t", "team", "default", { title: "Đội ngũ", stats: [{ value: "15", label: "Kỹ sư" }], departmentsTitle: "", departments: [] }),
  partners: section("t", "partners", "grid", { title: "Thiết bị từ các hãng", description: "", logos: ["huawei", "jasolar", "solis", "deye", "jinkosolar", "fronius"] }),
  faq: section("t", "faq", "default", { title: "Câu hỏi thường gặp", description: "", items: [{ question: "Câu hỏi của khách hàng?", answer: "Câu trả lời ngắn, đi thẳng vào vấn đề." }] }),
  featuredProjects: section("t", "featuredProjects", "default", { title: "Dự án tiêu biểu", description: "", pillar: "all", limit: "3", linkLabel: "Tất cả dự án", linkHref: "/projects" })
};

export function sectionTemplate(type: SectionType, id: string): Section | null {
  const template = (TEMPLATES as Record<string, Section>)[type];
  return template ? { ...structuredClone(template), id } : null;
}
