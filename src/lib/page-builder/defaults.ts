// Built-in layouts. They reproduce the website as it was before the page
// builder existed, so nothing changes until the owner publishes an edit, and
// "Khôi phục mặc định" always returns to this design. Only type imports are
// used so the module also runs in the Node test runner.
import type { FieldValues, GlobalDocument, GlobalKey, LayoutDocument, LayoutKey, PageDocument, PageKey, Section, SectionType } from "./schema";

const pillarCards = [
  { icon: "server", title: "Công nghệ thông tin", subtitle: "IT", description: "Tư vấn, thiết kế, xây dựng và cung cấp thiết bị công nghệ thông tin." },
  { icon: "bolt", title: "Hệ thống cơ điện", subtitle: "M&E", description: "Tư vấn, thiết kế, xây dựng và cung cấp hệ thống HVAC, điện." },
  { icon: "sun", title: "Năng lượng tái tạo", subtitle: "Renewable Energy", description: "Tư vấn, thiết kế, xây dựng, cung cấp sản phẩm và đầu tư dự án năng lượng tái tạo." }
];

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

const PAGE_DEFAULTS: Record<PageKey, PageDocument> = {
  home: {
    sections: [
      section("hero", "hero", "full-image", {
        eyebrow: "Giải pháp toàn diện",
        title: "CNTT, Cơ điện và Năng lượng tái tạo",
        description: "Công ty TIS tư vấn, thiết kế và thi công giải pháp cho công trình tại Việt Nam từ năm 2013. Bền vững, tối ưu và chuyên nghiệp.",
        image: "/images/projects/hero_main.jpg",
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
          { value: "29 tỷ+", label: "Giá trị dự án" },
          { value: "12", label: "Đối tác thiết bị" }
        ]
      }, { tone: "dark", spacing: "tall" }),
      section("contact", "cta", "image", {
        label: "Liên hệ tư vấn",
        eyebrow: "Bước tiếp theo",
        title: "Bắt đầu từ một cuộc trao đổi",
        description: "Chia sẻ loại công trình và nhu cầu sử dụng. Đội ngũ Công ty TIS sẽ giúp bạn xác định giải pháp phù hợp nhất, tối ưu chi phí và hiệu năng.",
        image: "/images/projects/bess_facility.jpg",
        showHotline: true,
        hotlineLabel: "Hotline tư vấn",
        hotlineNote: "Trao đổi trực tiếp để bắt đầu từ đúng bài toán của công trình.",
        buttonLabel: "Gửi yêu cầu trực tuyến",
        buttonHref: "/contact"
      })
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
          { icon: "bulb", title: "Đổi mới sáng tạo", subtitle: "Innovation", description: "" },
          { icon: "diamond", title: "Chất lượng vượt trội", subtitle: "Superior Quality", description: "" },
          { icon: "handshake", title: "Hợp tác bền vững", subtitle: "Sustainable Partnership", description: "" },
          { icon: "heart", title: "Trách nhiệm xã hội", subtitle: "Social Responsibility", description: "" }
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
  products: {
    sections: [
      section("intro", "pageHeader", "metrics-side", {
        eyebrow: "// Danh mục sản phẩm",
        title: "Thiết bị điện mặt trời",
        description: "Danh mục sản phẩm được lấy trực tiếp từ hệ thống Solar Shop, giúp bạn tìm đúng thiết bị theo từng nhóm ứng dụng.",
        signature: "TIS / PRODUCTS",
        metricsIntro: "Thống kê sản phẩm",
        metrics: [
          { label: "Phân loại sản phẩm", value: "04", detail: "Nhóm thiết bị chính" },
          { label: "Danh mục thiết bị", value: "50+", detail: "Inverter, Pin & Phụ kiện" },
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
        description: "Từ hệ thống CNTT cho cơ quan nhà nước đến điện mặt trời mái nhà cho doanh nghiệp, Công ty TIS đã thực hiện nhiều dự án trên cả nước.",
        signature: "TIS / PROJECTS",
        metricsIntro: "Thống kê dự án",
        metrics: [
          { label: "Công trình thi công", value: "50+", detail: "Dự án đã & đang triển khai" },
          { label: "Lĩnh vực thực hiện", value: "03", detail: "CNTT · Cơ điện · Năng\u00A0lượng" },
          { label: "Khu vực triển khai", value: "20+", detail: "Tỉnh thành trên toàn quốc" }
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
  hero: { type: "hero", variant: "split", hidden: false, tone: "default", spacing: "normal", data: { eyebrow: "Nhãn ngắn", title: "Tiêu đề nổi bật", description: "Một câu mô tả ngắn cho khách hàng.", image: "/images/projects/hero_main.jpg", imageAlt: "", overlay: "medium", primaryLabel: "Liên hệ ngay", primaryHref: "/contact", secondaryLabel: "", secondaryHref: "" } },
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
  partners: { type: "partners", variant: "grid", hidden: false, tone: "default", spacing: "normal", data: { title: "Đối tác thiết bị", description: "", logos: ["huawei", "jasolar", "solis", "deye", "jinkosolar", "fronius"] } }
};

export function sectionTemplate(type: SectionType, id: string): Section | null {
  const template = (TEMPLATES as Record<string, Omit<Section, "id">>)[type];
  return template ? { id, ...structuredClone(template) } : null;
}
