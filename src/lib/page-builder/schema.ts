// Page builder schema: which pages and global areas the owner may edit, the
// section library, the field specification for every editable value, and a
// strict sanitizer. The same specification drives the admin editor form and
// server-side validation, so the client can never store a field the server
// does not understand. This module has no imports so it can run in tests,
// on the server and in the browser.

export const ICON_KEYS = [
  "server", "bolt", "sun", "bulb", "diamond", "handshake", "heart", "eye", "target", "shield",
  "leaf", "tool", "users", "building", "chart", "plug", "wifi", "battery", "phone", "mail",
  "map-pin", "star", "check", "rocket", "clock", "award"
] as const;
export type IconKey = (typeof ICON_KEYS)[number];

export const ICON_LABELS: Record<IconKey, string> = {
  server: "Máy chủ", bolt: "Tia điện", sun: "Mặt trời", bulb: "Bóng đèn", diamond: "Kim cương",
  handshake: "Bắt tay", heart: "Trái tim", eye: "Con mắt", target: "Mục tiêu", shield: "Khiên",
  leaf: "Lá cây", tool: "Dụng cụ", users: "Con người", building: "Toà nhà", chart: "Biểu đồ",
  plug: "Phích cắm", wifi: "Wi-Fi", battery: "Pin", phone: "Điện thoại", mail: "Thư",
  "map-pin": "Vị trí", star: "Ngôi sao", check: "Dấu tích", rocket: "Tên lửa", clock: "Đồng hồ", award: "Giải thưởng"
};

export const PARTNER_LOGOS = [
  { value: "huawei", label: "Huawei", src: "/images/partners/huawei.png" },
  { value: "maxge", label: "MaxGE", src: "/images/partners/maxge.png" },
  { value: "jasolar", label: "JA Solar", src: "/images/partners/jasolar.png" },
  { value: "solis", label: "Solis", src: "/images/partners/solis.png" },
  { value: "deye", label: "Deye", src: "/images/partners/deye.png" },
  { value: "cyberpower", label: "CyberPower", src: "/images/partners/cyberpower.png" },
  { value: "jinkosolar", label: "Jinko Solar", src: "/images/partners/jinkosolar.png" },
  { value: "eve", label: "EVE", src: "/images/partners/eve.svg" },
  { value: "fronius", label: "Fronius", src: "/images/partners/fronius.svg" },
  { value: "sma", label: "SMA", src: "/images/partners/sma.svg" },
  { value: "luxpower", label: "LuxPower", src: "/images/partners/luxpower.png" },
  { value: "gcl", label: "GCL", src: "/images/partners/gcl.png" }
] as const;

type Option = { readonly value: string; readonly label: string };

type BaseField = { key: string; label: string; help?: string };
export type FieldSpec =
  | (BaseField & { kind: "text"; max: number; required?: boolean; placeholder?: string })
  | (BaseField & { kind: "textarea"; max: number; rows?: number; required?: boolean })
  | (BaseField & { kind: "href"; required?: boolean })
  | (BaseField & { kind: "image" })
  | (BaseField & { kind: "icon" })
  | (BaseField & { kind: "select"; options: readonly Option[] })
  | (BaseField & { kind: "boolean" })
  | (BaseField & { kind: "color"; initial: string })
  | (BaseField & { kind: "mapUrl" })
  | (BaseField & { kind: "strings"; maxItems: number; itemMax: number; itemLabel: string })
  | (BaseField & { kind: "choices"; options: readonly Option[] })
  | (BaseField & { kind: "list"; itemLabel: string; minItems: number; maxItems: number; fields: readonly FieldSpec[] });

export type FieldValues = Record<string, unknown>;

// ---------------------------------------------------------------------------
// Pages and global areas

export const PAGE_KEYS = ["home", "about", "solutions", "solar", "it", "me", "products", "projects", "contact"] as const;
export type PageKey = (typeof PAGE_KEYS)[number];
export const GLOBAL_KEYS = ["theme", "header", "footer"] as const;
export type GlobalKey = (typeof GLOBAL_KEYS)[number];
export type LayoutKey = PageKey | GlobalKey;
export const LAYOUT_KEYS: readonly LayoutKey[] = [...GLOBAL_KEYS, ...PAGE_KEYS];

export const PAGE_CONFIG: Record<PageKey, { label: string; path: string; locked: readonly SectionType[] }> = {
  home: { label: "Trang chủ", path: "/", locked: [] },
  about: { label: "Giới thiệu", path: "/about", locked: [] },
  solutions: { label: "Giải pháp", path: "/giai-phap", locked: [] },
  solar: { label: "Giải pháp: Điện mặt trời mái nhà", path: "/giai-phap/dien-mat-troi-mai-nha", locked: [] },
  it: { label: "Giải pháp: Công nghệ thông tin", path: "/giai-phap/cong-nghe-thong-tin", locked: [] },
  me: { label: "Giải pháp: Cơ điện", path: "/giai-phap/co-dien", locked: [] },
  products: { label: "Sản phẩm", path: "/products", locked: ["productCatalog"] },
  projects: { label: "Dự án", path: "/projects", locked: ["projectsGrid"] },
  contact: { label: "Liên hệ", path: "/contact", locked: ["contactForm"] }
};

export const GLOBAL_CONFIG: Record<GlobalKey, { label: string; description: string }> = {
  theme: { label: "Màu sắc & kiểu dáng", description: "Màu nhấn, độ bo góc của thẻ và nút trên toàn website." },
  header: { label: "Đầu trang (menu)", description: "Logo, các mục menu, hotline và nút liên hệ." },
  footer: { label: "Chân trang", description: "Mô tả, thông tin liên hệ, bản đồ và dòng bản quyền." }
};

export function isLayoutKey(value: unknown): value is LayoutKey {
  return typeof value === "string" && (LAYOUT_KEYS as readonly string[]).includes(value);
}
export function isPageKey(value: unknown): value is PageKey {
  return typeof value === "string" && (PAGE_KEYS as readonly string[]).includes(value);
}
export function layoutKeyLabel(key: LayoutKey) {
  return isPageKey(key) ? PAGE_CONFIG[key].label : GLOBAL_CONFIG[key].label;
}

// ---------------------------------------------------------------------------
// Global areas

// Green and sun yellow are taken from the TIS logo.
export const DEFAULT_ACCENT = "#0b6b3a";
export const DEFAULT_BUTTON = "#fdc800";

export const RADIUS_OPTIONS = [
  { value: "sharp", label: "Vuông vức" },
  { value: "normal", label: "Bo vừa (mặc định)" },
  { value: "rounded", label: "Bo tròn nhiều" }
] as const;

export const GLOBAL_FIELDS: Record<GlobalKey, readonly FieldSpec[]> = {
  theme: [
    { kind: "color", key: "accent", initial: DEFAULT_ACCENT, label: "Màu thương hiệu", help: "Dùng cho chữ nhấn, liên kết, biểu tượng và dải màu. Website tự làm đậm hoặc nhạt màu này khi cần để chữ luôn đủ tương phản." },
    { kind: "color", key: "button", initial: DEFAULT_BUTTON, label: "Màu nút chính", help: "Nền của các nút kêu gọi hành động. Màu chữ trên nút tự chọn đen hoặc trắng." },
    { kind: "select", key: "radius", label: "Độ bo góc thẻ và nút", options: RADIUS_OPTIONS }
  ],
  header: [
    { kind: "image", key: "logo", label: "Logo" },
    { kind: "text", key: "logoAlt", label: "Mô tả logo (cho người khiếm thị)", max: 80 },
    {
      kind: "list", key: "nav", label: "Mục menu", itemLabel: "Mục", minItems: 1, maxItems: 8,
      fields: [
        { kind: "text", key: "label", label: "Tên hiển thị", max: 40, required: true },
        { kind: "href", key: "href", label: "Liên kết", required: true },
        { kind: "boolean", key: "hidden", label: "Ẩn mục này" }
      ]
    },
    { kind: "boolean", key: "showHotline", label: "Hiện số hotline trên menu" },
    { kind: "boolean", key: "showThemeToggle", label: "Hiện nút chuyển sáng/tối" },
    { kind: "boolean", key: "showCta", label: "Hiện nút liên hệ" },
    { kind: "text", key: "ctaLabel", label: "Chữ trên nút liên hệ", max: 30 },
    { kind: "href", key: "ctaHref", label: "Liên kết của nút liên hệ" }
  ],
  footer: [
    { kind: "textarea", key: "description", label: "Mô tả dưới logo", max: 500, rows: 2, help: "Để trống thì hiện tên pháp lý của công ty." },
    { kind: "boolean", key: "showAddress", label: "Hiện địa chỉ trụ sở" },
    { kind: "boolean", key: "showContacts", label: "Hiện hotline và email" },
    { kind: "boolean", key: "showMap", label: "Hiện bản đồ" },
    { kind: "mapUrl", key: "mapUrl", label: "Địa chỉ nhúng bản đồ Google Maps", help: "Trên Google Maps chọn Chia sẻ → Nhúng bản đồ, rồi dán đường dẫn trong src=\"…\" (bắt đầu bằng https://www.google.com/maps/embed hoặc https://maps.google.com/maps)." },
    { kind: "text", key: "copyright", label: "Dòng bản quyền", max: 200, help: "{year} sẽ được thay bằng năm hiện tại." }
  ]
};

// ---------------------------------------------------------------------------
// Section library

export const TONES = [
  { value: "default", label: "Nền trang" },
  { value: "muted", label: "Nền xám nhạt" },
  { value: "dark", label: "Nền tối" },
  { value: "accent", label: "Nền màu nhấn" }
] as const;
export type Tone = (typeof TONES)[number]["value"];

export const SPACINGS = [
  { value: "compact", label: "Gọn" },
  { value: "normal", label: "Vừa" },
  { value: "tall", label: "Cao (căn giữa)" }
] as const;
export type Spacing = (typeof SPACINGS)[number]["value"];

export const SECTION_TYPES = [
  "hero", "pageHeader", "cards", "stats", "text", "columns", "checklist", "imageText", "cta",
  "companyInfo", "team", "partners", "faq", "featuredProjects", "productCatalog", "projectsGrid", "contactForm"
] as const;
export type SectionType = (typeof SECTION_TYPES)[number];

export type SectionSpec = {
  label: string;
  description: string;
  variants: readonly Option[];
  toneable: boolean;
  locked?: boolean;
  fields: readonly FieldSpec[];
};

const CTA_FIELDS: readonly FieldSpec[] = [
  { kind: "text", key: "primaryLabel", label: "Nút chính – chữ", max: 40 },
  { kind: "href", key: "primaryHref", label: "Nút chính – liên kết" },
  { kind: "text", key: "secondaryLabel", label: "Nút phụ – chữ", max: 40 },
  { kind: "href", key: "secondaryHref", label: "Nút phụ – liên kết" }
];

const COLUMN_OPTIONS = [
  { value: "2", label: "2 cột" },
  { value: "3", label: "3 cột" },
  { value: "4", label: "4 cột" }
] as const;

export const SECTION_SPECS: Record<SectionType, SectionSpec> = {
  hero: {
    label: "Ảnh bìa lớn",
    description: "Tiêu đề lớn trên ảnh nền, kèm nút kêu gọi hành động.",
    variants: [
      { value: "full-image", label: "Ảnh tràn nền, chữ bên trái" },
      { value: "centered", label: "Ảnh tràn nền, chữ ở giữa" },
      { value: "split", label: "Chia đôi: chữ trái, ảnh phải" }
    ],
    toneable: false,
    fields: [
      { kind: "text", key: "eyebrow", label: "Dòng nhãn nhỏ", max: 60 },
      { kind: "text", key: "title", label: "Tiêu đề", max: 140, required: true },
      { kind: "textarea", key: "description", label: "Mô tả", max: 600, rows: 3 },
      { kind: "image", key: "image", label: "Ảnh" },
      { kind: "text", key: "imageAlt", label: "Mô tả ảnh", max: 160 },
      { kind: "select", key: "overlay", label: "Độ tối lớp phủ trên ảnh", options: [
        { value: "light", label: "Nhẹ" }, { value: "medium", label: "Vừa" }, { value: "strong", label: "Đậm" }
      ] },
      ...CTA_FIELDS
    ]
  },
  pageHeader: {
    label: "Đầu trang con",
    description: "Tiêu đề trang, mô tả và các số liệu nổi bật (như trang Giới thiệu).",
    variants: [
      { value: "metrics-side", label: "Số liệu bên phải" },
      { value: "simple", label: "Chỉ tiêu đề và mô tả" }
    ],
    toneable: false,
    fields: [
      { kind: "text", key: "eyebrow", label: "Dòng nhãn nhỏ", max: 60 },
      { kind: "text", key: "title", label: "Tiêu đề trang", max: 140, required: true },
      { kind: "textarea", key: "description", label: "Mô tả", max: 600, rows: 3 },
      { kind: "text", key: "signature", label: "Chữ ký góc dưới", max: 60 },
      { kind: "text", key: "metricsIntro", label: "Tiêu đề nhóm số liệu", max: 60 },
      {
        kind: "list", key: "metrics", label: "Số liệu", itemLabel: "Số liệu", minItems: 0, maxItems: 4,
        fields: [
          { kind: "text", key: "label", label: "Nhãn", max: 60 },
          { kind: "text", key: "value", label: "Giá trị", max: 20, required: true },
          { kind: "text", key: "detail", label: "Ghi chú", max: 80 }
        ]
      }
    ]
  },
  cards: {
    label: "Thẻ nội dung",
    description: "Lưới thẻ có biểu tượng: lĩnh vực, giá trị, dịch vụ…",
    variants: [
      { value: "cards", label: "Thẻ có biểu tượng tròn" },
      { value: "icon-grid", label: "Lưới biểu tượng gọn" },
      { value: "numbered", label: "Danh sách đánh số" },
      { value: "showcase", label: "Thẻ ảnh, thẻ đầu tiên lớn nhất" },
      { value: "steps", label: "Quy trình theo thứ tự" }
    ],
    toneable: true,
    fields: [
      { kind: "text", key: "title", label: "Tiêu đề khối", max: 140 },
      { kind: "textarea", key: "description", label: "Mô tả khối", max: 600, rows: 2 },
      { kind: "select", key: "columns", label: "Số cột (màn hình lớn)", options: COLUMN_OPTIONS },
      {
        kind: "list", key: "items", label: "Thẻ", itemLabel: "Thẻ", minItems: 1, maxItems: 12,
        fields: [
          { kind: "icon", key: "icon", label: "Biểu tượng" },
          { kind: "text", key: "title", label: "Tiêu đề", max: 100, required: true },
          { kind: "text", key: "subtitle", label: "Dòng phụ", max: 100 },
          { kind: "textarea", key: "description", label: "Mô tả", max: 500, rows: 2 },
          { kind: "image", key: "image", label: "Ảnh (kiểu Thẻ ảnh)" },
          { kind: "text", key: "imageAlt", label: "Mô tả ảnh", max: 160 },
          { kind: "href", key: "href", label: "Liên kết khi bấm vào thẻ" }
        ]
      }
    ]
  },
  stats: {
    label: "Con số nổi bật",
    description: "Dải số liệu lớn: năm hoạt động, nhân sự, giá trị dự án…",
    variants: [
      { value: "band", label: "Số lớn trên một dải" },
      { value: "panels", label: "Mỗi số một thẻ" }
    ],
    toneable: true,
    fields: [
      { kind: "text", key: "title", label: "Tiêu đề khối", max: 140 },
      { kind: "textarea", key: "description", label: "Mô tả khối", max: 600, rows: 2 },
      {
        kind: "list", key: "items", label: "Con số", itemLabel: "Con số", minItems: 1, maxItems: 8,
        fields: [
          { kind: "text", key: "value", label: "Giá trị", max: 20, required: true },
          { kind: "text", key: "label", label: "Nhãn", max: 60, required: true }
        ]
      }
    ]
  },
  text: {
    label: "Đoạn văn",
    description: "Tiêu đề và vài đoạn văn bản.",
    variants: [
      { value: "panel", label: "Trong khung" },
      { value: "plain", label: "Không khung" },
      { value: "centered", label: "Căn giữa" }
    ],
    toneable: true,
    fields: [
      { kind: "text", key: "eyebrow", label: "Dòng nhãn nhỏ", max: 60 },
      { kind: "text", key: "title", label: "Tiêu đề", max: 140 },
      { kind: "textarea", key: "body", label: "Nội dung", max: 4000, rows: 6, help: "Cách một dòng trống để tách đoạn." },
      { kind: "select", key: "width", label: "Độ rộng", options: [{ value: "narrow", label: "Hẹp, dễ đọc" }, { value: "wide", label: "Rộng" }] }
    ]
  },
  columns: {
    label: "Các cột chữ",
    description: "2–4 cột ngắn có tiêu đề, ví dụ Tầm nhìn và Sứ mệnh.",
    variants: [
      { value: "panels", label: "Mỗi cột một khung" },
      { value: "plain", label: "Không khung" }
    ],
    toneable: true,
    fields: [
      { kind: "text", key: "title", label: "Tiêu đề khối", max: 140 },
      {
        kind: "list", key: "items", label: "Cột", itemLabel: "Cột", minItems: 1, maxItems: 4,
        fields: [
          { kind: "icon", key: "icon", label: "Biểu tượng" },
          { kind: "text", key: "title", label: "Tiêu đề", max: 100, required: true },
          { kind: "textarea", key: "body", label: "Nội dung", max: 1500, rows: 4 }
        ]
      }
    ]
  },
  checklist: {
    label: "Danh sách tích",
    description: "Danh sách có dấu tích, ví dụ các lĩnh vực dịch vụ.",
    variants: [
      { value: "panel", label: "Một cột trong khung" },
      { value: "two-column", label: "Hai cột trong khung" }
    ],
    toneable: true,
    fields: [
      { kind: "text", key: "title", label: "Tiêu đề", max: 140 },
      { kind: "textarea", key: "description", label: "Mô tả", max: 600, rows: 2 },
      { kind: "strings", key: "items", label: "Các dòng", itemLabel: "Dòng", maxItems: 20, itemMax: 200 }
    ]
  },
  imageText: {
    label: "Ảnh và chữ",
    description: "Một ảnh bên cạnh đoạn giới thiệu và nút bấm.",
    variants: [
      { value: "image-left", label: "Ảnh bên trái" },
      { value: "image-right", label: "Ảnh bên phải" }
    ],
    toneable: true,
    fields: [
      { kind: "text", key: "eyebrow", label: "Dòng nhãn nhỏ", max: 60 },
      { kind: "text", key: "title", label: "Tiêu đề", max: 140, required: true },
      { kind: "textarea", key: "body", label: "Nội dung", max: 2000, rows: 5, help: "Cách một dòng trống để tách đoạn." },
      { kind: "image", key: "image", label: "Ảnh" },
      { kind: "text", key: "imageAlt", label: "Mô tả ảnh", max: 160 },
      { kind: "text", key: "primaryLabel", label: "Nút – chữ", max: 40 },
      { kind: "href", key: "primaryHref", label: "Nút – liên kết" }
    ]
  },
  cta: {
    label: "Kêu gọi liên hệ",
    description: "Khối mời khách gọi hotline hoặc gửi yêu cầu.",
    variants: [
      { value: "image", label: "Ảnh nền và thẻ hotline" },
      { value: "band", label: "Dải màu đơn giản" }
    ],
    toneable: false,
    fields: [
      { kind: "text", key: "label", label: "Nhãn góc trên", max: 60 },
      { kind: "text", key: "eyebrow", label: "Dòng nhãn nhỏ", max: 60 },
      { kind: "text", key: "title", label: "Tiêu đề", max: 140, required: true },
      { kind: "textarea", key: "description", label: "Mô tả", max: 600, rows: 3 },
      { kind: "image", key: "image", label: "Ảnh nền (kiểu ảnh nền)" },
      { kind: "boolean", key: "showHotline", label: "Hiện hotline (lấy từ Thông tin công ty)" },
      { kind: "text", key: "hotlineLabel", label: "Nhãn hotline", max: 60 },
      { kind: "text", key: "hotlineNote", label: "Ghi chú dưới hotline", max: 200 },
      { kind: "text", key: "buttonLabel", label: "Nút – chữ", max: 40 },
      { kind: "href", key: "buttonHref", label: "Nút – liên kết" }
    ]
  },
  companyInfo: {
    label: "Thông tin doanh nghiệp",
    description: "Bảng tên pháp lý, MST, địa chỉ… lấy từ mục Thông tin công ty.",
    variants: [
      { value: "with-aside", label: "Kèm danh sách bên cạnh" },
      { value: "info-only", label: "Chỉ bảng thông tin" }
    ],
    toneable: true,
    fields: [
      { kind: "text", key: "title", label: "Tiêu đề bảng thông tin", max: 140 },
      { kind: "text", key: "asideTitle", label: "Tiêu đề danh sách bên cạnh", max: 140 },
      {
        kind: "list", key: "asideItems", label: "Danh sách bên cạnh", itemLabel: "Mục", minItems: 0, maxItems: 6,
        fields: [
          { kind: "text", key: "title", label: "Tiêu đề", max: 100, required: true },
          { kind: "text", key: "subtitle", label: "Nhãn phụ", max: 40 },
          { kind: "textarea", key: "description", label: "Mô tả", max: 500, rows: 2 }
        ]
      }
    ]
  },
  team: {
    label: "Đội ngũ",
    description: "Số lượng nhân sự và cơ cấu phòng ban.",
    variants: [{ value: "default", label: "Thẻ số liệu và bảng phòng ban" }],
    toneable: true,
    fields: [
      { kind: "text", key: "title", label: "Tiêu đề", max: 140 },
      {
        kind: "list", key: "stats", label: "Số liệu", itemLabel: "Số liệu", minItems: 0, maxItems: 4,
        fields: [
          { kind: "text", key: "value", label: "Giá trị", max: 20, required: true },
          { kind: "text", key: "label", label: "Nhãn", max: 60, required: true }
        ]
      },
      { kind: "text", key: "departmentsTitle", label: "Tiêu đề bảng phòng ban", max: 140 },
      {
        kind: "list", key: "departments", label: "Phòng ban", itemLabel: "Phòng ban", minItems: 0, maxItems: 12,
        fields: [
          { kind: "text", key: "name", label: "Tên", max: 80, required: true },
          { kind: "text", key: "count", label: "Số người", max: 20 }
        ]
      }
    ]
  },
  partners: {
    label: "Đối tác thiết bị",
    description: "Lưới logo các hãng đối tác.",
    variants: [
      { value: "grid", label: "Lưới logo" },
      { value: "strip", label: "Một hàng logo" }
    ],
    toneable: true,
    fields: [
      { kind: "text", key: "title", label: "Tiêu đề", max: 140 },
      { kind: "textarea", key: "description", label: "Mô tả", max: 600, rows: 2 },
      { kind: "choices", key: "logos", label: "Logo hiển thị", options: PARTNER_LOGOS }
    ]
  },
  faq: {
    label: "Hỏi đáp",
    description: "Câu hỏi thường gặp. Google và các công cụ AI đọc trực tiếp nội dung này.",
    variants: [{ value: "default", label: "Tiêu đề bên trái, câu hỏi bên phải" }],
    toneable: true,
    fields: [
      { kind: "text", key: "title", label: "Tiêu đề khối", max: 140 },
      { kind: "textarea", key: "description", label: "Mô tả khối", max: 600, rows: 2 },
      {
        kind: "list", key: "items", label: "Câu hỏi", itemLabel: "Câu hỏi", minItems: 1, maxItems: 15,
        fields: [
          { kind: "text", key: "question", label: "Câu hỏi", max: 200, required: true },
          { kind: "textarea", key: "answer", label: "Trả lời", max: 1500, rows: 4, required: true, help: "Trả lời thẳng ở câu đầu tiên, giải thích thêm ở các câu sau." }
        ]
      }
    ]
  },
  featuredProjects: {
    label: "Dự án tiêu biểu",
    description: "Các dự án mới nhất có ảnh thật, lấy tự động từ mục Dự án.",
    variants: [{ value: "default", label: "Một dự án lớn và các dự án nhỏ" }],
    toneable: true,
    fields: [
      { kind: "text", key: "title", label: "Tiêu đề khối", max: 140 },
      { kind: "textarea", key: "description", label: "Mô tả khối", max: 600, rows: 2 },
      { kind: "select", key: "pillar", label: "Lĩnh vực", options: [
        { value: "all", label: "Tất cả" }, { value: "renewable", label: "Năng lượng tái tạo" }, { value: "it", label: "Công nghệ thông tin" }, { value: "me", label: "Cơ điện" }
      ] },
      { kind: "select", key: "limit", label: "Số dự án", options: [{ value: "3", label: "3 dự án" }, { value: "1", label: "1 dự án" }, { value: "2", label: "2 dự án" }] },
      { kind: "text", key: "linkLabel", label: "Liên kết – chữ", max: 40 },
      { kind: "href", key: "linkHref", label: "Liên kết – địa chỉ" }
    ]
  },
  productCatalog: {
    label: "Danh mục sản phẩm",
    description: "Bộ lọc và danh sách sản phẩm lấy từ mục Sản phẩm.",
    variants: [
      { value: "comfortable", label: "Nhiều sản phẩm mỗi hàng (tối đa 5)" },
      { value: "large", label: "Thẻ lớn (tối đa 3 mỗi hàng)" }
    ],
    toneable: false,
    locked: true,
    fields: [
      { kind: "boolean", key: "showCategoryNav", label: "Hiện mục lục danh mục phía trên" }
    ]
  },
  projectsGrid: {
    label: "Danh sách dự án",
    description: "Bộ lọc và các dự án lấy từ mục Dự án.",
    variants: [
      { value: "two-columns", label: "2 cột" },
      { value: "three-columns", label: "3 cột" }
    ],
    toneable: false,
    locked: true,
    fields: []
  },
  contactForm: {
    label: "Biểu mẫu liên hệ",
    description: "Thông tin liên hệ và form gửi yêu cầu.",
    variants: [{ value: "default", label: "Thông tin bên trái, form bên phải" }],
    toneable: false,
    locked: true,
    fields: [
      { kind: "text", key: "eyebrow", label: "Dòng nhãn nhỏ", max: 60 },
      { kind: "text", key: "title", label: "Tiêu đề", max: 140, required: true },
      { kind: "textarea", key: "description", label: "Mô tả", max: 600, rows: 3 },
      { kind: "boolean", key: "showLegalName", label: "Hiện tên pháp lý và phương châm" },
      { kind: "text", key: "formEyebrow", label: "Nhãn trên form", max: 60 },
      { kind: "text", key: "formTitle", label: "Tiêu đề form", max: 140 },
      { kind: "textarea", key: "formDescription", label: "Mô tả form", max: 600, rows: 3 }
    ]
  }
};

export function addableSectionTypes(page: PageKey): SectionType[] {
  return SECTION_TYPES.filter((type) => !SECTION_SPECS[type].locked);
}

export function allowedSectionTypes(page: PageKey): SectionType[] {
  return [...addableSectionTypes(page), ...PAGE_CONFIG[page].locked];
}

// ---------------------------------------------------------------------------
// Documents

export type Section = {
  id: string;
  type: SectionType;
  hidden: boolean;
  variant: string;
  tone: Tone;
  spacing: Spacing;
  data: FieldValues;
};
export type PageDocument = { sections: Section[] };
export type GlobalDocument = { data: FieldValues };
export type LayoutDocument = PageDocument | GlobalDocument;

export const MAX_SECTIONS = 30;
export const LAYOUT_DOCUMENT_VERSION = 1;

export class LayoutValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "LayoutValidationError";
  }
}

// ---------------------------------------------------------------------------
// Value validation

const CONTROL_CHARACTERS = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u200b\u2028\u2029]/g;

function cleanText(value: unknown, multiline: boolean) {
  if (value === null || value === undefined) return "";
  if (typeof value !== "string" && typeof value !== "number") throw new LayoutValidationError("Dữ liệu không hợp lệ.");
  let text = String(value).replace(/\r\n?/g, "\n").replace(CONTROL_CHARACTERS, "");
  // Collapse ordinary whitespace only; a deliberate non-breaking space is kept.
  text = multiline ? text.replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n") : text.replace(/[ \t\n\f\v]+/g, " ");
  return text.replace(/^[ \t\n\f\v]+|[ \t\n\f\v]+$/g, "");
}

export function isSafeHref(value: string) {
  if (value.length > 500 || /[\s\\<>"']/.test(value)) return false;
  if (/^\/(?!\/)/.test(value)) return true;
  if (/^#[A-Za-z0-9_-]{1,60}$/.test(value)) return true;
  if (/^tel:\+?[0-9().-]{3,30}$/.test(value)) return true;
  if (/^mailto:[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value)) return true;
  if (/^https:\/\//i.test(value)) {
    try {
      const url = new URL(value);
      return url.protocol === "https:" && Boolean(url.hostname) && !url.username && !url.password;
    } catch {
      return false;
    }
  }
  return false;
}

const LOCAL_IMAGE = /^\/(images|brand)\/(?!.*\.\.)[A-Za-z0-9._\-/]+\.(jpe?g|png|webp|svg)$/i;

export function isSafeImageUrl(value: string) {
  if (value.length > 1000) return false;
  if (LOCAL_IMAGE.test(value)) return true;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname === "res.cloudinary.com" && /^\/[A-Za-z0-9_-]+\/image\/upload\//.test(url.pathname)
      && !url.username && !url.password && !url.search && !url.hash;
  } catch {
    return false;
  }
}

// Only the two Google Maps embed origins that the CSP frame-src allows.
export const MAP_EMBED_ORIGINS = ["https://maps.google.com", "https://www.google.com"] as const;

export function isSafeMapUrl(value: string) {
  if (value.length > 2000 || /[\s<>"'\\]/.test(value)) return false;
  try {
    const url = new URL(value);
    if (!(MAP_EMBED_ORIGINS as readonly string[]).includes(url.origin) || url.username || url.password) return false;
    return url.origin === "https://www.google.com" ? url.pathname.startsWith("/maps/embed") : url.pathname.startsWith("/maps");
  } catch {
    return false;
  }
}

function sanitizeField(field: FieldSpec, value: unknown, path: string): unknown {
  const label = path ? `${path} › ${field.label}` : field.label;
  switch (field.kind) {
    case "text":
    case "textarea": {
      const text = cleanText(value, field.kind === "textarea");
      if (text.length > field.max) throw new LayoutValidationError(`${label}: tối đa ${field.max} ký tự.`);
      if (field.required && !text) throw new LayoutValidationError(`${label}: không được để trống.`);
      return text;
    }
    case "href": {
      const text = cleanText(value, false);
      if (!text) {
        if (field.required) throw new LayoutValidationError(`${label}: không được để trống.`);
        return "";
      }
      if (!isSafeHref(text)) throw new LayoutValidationError(`${label}: liên kết phải bắt đầu bằng /, #, https://, tel: hoặc mailto:.`);
      return text;
    }
    case "image": {
      const text = cleanText(value, false);
      if (text && !isSafeImageUrl(text)) throw new LayoutValidationError(`${label}: chỉ dùng ảnh trong thư viện của website hoặc ảnh đã tải lên.`);
      return text;
    }
    case "mapUrl": {
      const text = cleanText(value, false);
      if (text && !isSafeMapUrl(text)) throw new LayoutValidationError(`${label}: chỉ chấp nhận địa chỉ nhúng của Google Maps.`);
      return text;
    }
    case "icon": {
      const text = cleanText(value, false);
      if (!text) return "";
      if (!(ICON_KEYS as readonly string[]).includes(text)) throw new LayoutValidationError(`${label}: biểu tượng không hợp lệ.`);
      return text;
    }
    case "select": {
      const text = cleanText(value, false);
      if (!field.options.some((option) => option.value === text)) throw new LayoutValidationError(`${label}: lựa chọn không hợp lệ.`);
      return text;
    }
    case "boolean":
      return value === true || value === "true" || value === "on";
    case "color": {
      const text = cleanText(value, false).toLowerCase();
      if (!/^#[0-9a-f]{6}$/.test(text)) throw new LayoutValidationError(`${label}: màu phải có dạng #RRGGBB.`);
      return text;
    }
    case "strings": {
      if (value === undefined || value === null) return [];
      if (!Array.isArray(value)) throw new LayoutValidationError(`${label}: dữ liệu không hợp lệ.`);
      const items = value.map((item) => cleanText(item, false)).filter(Boolean);
      if (items.length > field.maxItems) throw new LayoutValidationError(`${label}: tối đa ${field.maxItems} dòng.`);
      for (const item of items) if (item.length > field.itemMax) throw new LayoutValidationError(`${label}: mỗi dòng tối đa ${field.itemMax} ký tự.`);
      return items;
    }
    case "choices": {
      if (value === undefined || value === null) return [];
      if (!Array.isArray(value)) throw new LayoutValidationError(`${label}: dữ liệu không hợp lệ.`);
      const allowed = new Set(field.options.map((option) => option.value));
      const picked = [...new Set(value.map((item) => String(item)))];
      if (picked.some((item) => !allowed.has(item))) throw new LayoutValidationError(`${label}: lựa chọn không hợp lệ.`);
      return field.options.map((option) => option.value).filter((item) => picked.includes(item));
    }
    case "list": {
      if (value === undefined || value === null) value = [];
      if (!Array.isArray(value)) throw new LayoutValidationError(`${label}: dữ liệu không hợp lệ.`);
      if (value.length > field.maxItems) throw new LayoutValidationError(`${label}: tối đa ${field.maxItems} ${field.itemLabel.toLowerCase()}.`);
      if (value.length < field.minItems) throw new LayoutValidationError(`${label}: cần ít nhất ${field.minItems} ${field.itemLabel.toLowerCase()}.`);
      return value.map((item, index) => sanitizeFields(field.fields, item, `${label} ${index + 1}`));
    }
  }
}

export function sanitizeFields(fields: readonly FieldSpec[], input: unknown, path = ""): FieldValues {
  if (input === null || typeof input !== "object" || Array.isArray(input)) throw new LayoutValidationError(`${path || "Dữ liệu"}: không hợp lệ.`);
  const source = input as Record<string, unknown>;
  const output: FieldValues = {};
  for (const field of fields) output[field.key] = sanitizeField(field, source[field.key], path);
  return output;
}

function optionValue<T extends string>(options: readonly { value: T }[], value: unknown, label: string): T {
  const match = options.find((option) => option.value === value);
  if (!match) throw new LayoutValidationError(`${label}: lựa chọn không hợp lệ.`);
  return match.value;
}

export function sanitizeSection(page: PageKey, input: unknown, position: number): Section {
  if (input === null || typeof input !== "object" || Array.isArray(input)) throw new LayoutValidationError(`Khối ${position}: không hợp lệ.`);
  const source = input as Record<string, unknown>;
  const type = source.type;
  if (typeof type !== "string" || !(allowedSectionTypes(page) as string[]).includes(type)) {
    throw new LayoutValidationError(`Khối ${position}: loại khối không dùng được trên trang này.`);
  }
  const spec = SECTION_SPECS[type as SectionType];
  const name = `Khối ${position} (${spec.label})`;
  const id = typeof source.id === "string" ? source.id : "";
  if (!/^[a-z][a-z0-9-]{0,39}$/.test(id)) throw new LayoutValidationError(`${name}: mã khối phải là chữ thường, số hoặc gạch ngang.`);
  return {
    id,
    type: type as SectionType,
    hidden: spec.locked ? false : source.hidden === true,
    variant: optionValue(spec.variants, source.variant, `${name} › Kiểu trình bày`),
    tone: spec.toneable ? optionValue(TONES, source.tone, `${name} › Nền`) : "default",
    spacing: spec.toneable ? optionValue(SPACINGS, source.spacing, `${name} › Khoảng cách`) : "normal",
    data: sanitizeFields(spec.fields, source.data ?? {}, name)
  };
}

export function sanitizePageDocument(page: PageKey, input: unknown): PageDocument {
  if (input === null || typeof input !== "object" || !Array.isArray((input as PageDocument).sections)) {
    throw new LayoutValidationError("Bố cục trang không hợp lệ.");
  }
  const rawSections = (input as PageDocument).sections as unknown[];
  if (rawSections.length > MAX_SECTIONS) throw new LayoutValidationError(`Một trang có tối đa ${MAX_SECTIONS} khối.`);
  const sections = rawSections.map((section, index) => sanitizeSection(page, section, index + 1));
  const ids = new Set<string>();
  for (const section of sections) {
    if (ids.has(section.id)) throw new LayoutValidationError(`Mã khối "${section.id}" bị trùng.`);
    ids.add(section.id);
  }
  for (const locked of PAGE_CONFIG[page].locked) {
    const count = sections.filter((section) => section.type === locked).length;
    if (count !== 1) throw new LayoutValidationError(`Trang ${PAGE_CONFIG[page].label} phải có đúng một khối "${SECTION_SPECS[locked].label}".`);
  }
  if (!sections.some((section) => !section.hidden)) throw new LayoutValidationError("Trang phải có ít nhất một khối đang hiện.");
  return { sections };
}

export function sanitizeGlobalDocument(key: GlobalKey, input: unknown): GlobalDocument {
  if (input === null || typeof input !== "object") throw new LayoutValidationError("Dữ liệu không hợp lệ.");
  const data = sanitizeFields(GLOBAL_FIELDS[key], (input as GlobalDocument).data ?? {}, GLOBAL_CONFIG[key].label);
  if (key === "header" && data.showCta && (!data.ctaLabel || !data.ctaHref)) {
    throw new LayoutValidationError("Đầu trang: nút liên hệ cần có chữ và liên kết.");
  }
  if (key === "footer" && data.showMap && !data.mapUrl) {
    throw new LayoutValidationError("Chân trang: cần địa chỉ nhúng bản đồ khi bật hiện bản đồ.");
  }
  return { data };
}

export function sanitizeLayoutDocument(key: LayoutKey, input: unknown): LayoutDocument {
  return isPageKey(key) ? sanitizePageDocument(key, input) : sanitizeGlobalDocument(key, input);
}

// Stored JSON is wrapped with a version so later schema changes can be read.
export function serializeLayoutDocument(document: LayoutDocument) {
  return JSON.stringify({ v: LAYOUT_DOCUMENT_VERSION, doc: document });
}

// A layout saved before a field existed gets that field's initial value, so
// adding a field never invalidates (and silently discards) an owner's design.
function fillMissingFields(fields: readonly FieldSpec[], input: unknown): unknown {
  if (input === null || typeof input !== "object" || Array.isArray(input)) return input;
  const output: FieldValues = { ...(input as FieldValues) };
  const initial = emptyFieldValues(fields);
  for (const field of fields) {
    const value = output[field.key];
    if (value === undefined) output[field.key] = initial[field.key];
    else if (field.kind === "list" && Array.isArray(value)) output[field.key] = value.map((item) => fillMissingFields(field.fields, item));
  }
  return output;
}

function upgradeStoredDocument(key: LayoutKey, doc: unknown): unknown {
  if (doc === null || typeof doc !== "object") return doc;
  if (!isPageKey(key)) return { ...doc, data: fillMissingFields(GLOBAL_FIELDS[key], (doc as GlobalDocument).data ?? {}) };
  const sections = (doc as PageDocument).sections;
  if (!Array.isArray(sections)) return doc;
  return {
    ...doc,
    sections: sections.map((section) => {
      const spec = section && typeof section === "object" ? SECTION_SPECS[section.type] : undefined;
      return spec ? { ...section, data: fillMissingFields(spec.fields, section.data ?? {}) } : section;
    })
  };
}

export function parseStoredLayout(key: LayoutKey, stored: unknown): LayoutDocument {
  const value = typeof stored === "string" ? JSON.parse(stored) : stored;
  if (!value || typeof value !== "object" || (value as { v?: unknown }).v !== LAYOUT_DOCUMENT_VERSION) {
    throw new LayoutValidationError("Phiên bản bố cục không được hỗ trợ.");
  }
  return sanitizeLayoutDocument(key, upgradeStoredDocument(key, (value as { doc: unknown }).doc));
}

// ---------------------------------------------------------------------------
// Theme

function hexToRgb(hex: string) {
  const value = Number.parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255] as const;
}

function rgbToHex([r, g, b]: readonly number[]) {
  return `#${[r, g, b].map((channel) => Math.round(Math.min(255, Math.max(0, channel))).toString(16).padStart(2, "0")).join("")}`;
}

function mix(hex: string, target: readonly number[], amount: number) {
  const rgb = hexToRgb(hex);
  return rgbToHex(rgb.map((channel, index) => channel + (target[index] - channel) * amount));
}

function relativeLuminance(hex: string) {
  const [r, g, b] = hexToRgb(hex).map((channel) => {
    const c = channel / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(a: string, b: string) {
  const [high, low] = [relativeLuminance(a), relativeLuminance(b)].sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
}

// The least favourable surface text sits on in each mode (see globals.css).
const DARK_SURFACE = "#1c2b22";
const LIGHT_SURFACE = "#edf2ee";
const BLACK = [0, 0, 0] as const;
const WHITE = [255, 255, 255] as const;

function readableOn(color: string, surface: string, target: readonly number[], fallback: string) {
  for (let step = 0; step <= 20; step += 1) {
    const candidate = step === 0 ? color : mix(color, target, step / 20);
    if (contrastRatio(candidate, surface) >= 4.5) return candidate;
  }
  return fallback;
}

/** The accent, lightened just enough to read as text on dark site surfaces. */
export function accentOnDark(accent: string) {
  return readableOn(accent, DARK_SURFACE, WHITE, "#ffffff");
}

/** The accent, darkened just enough to read as text on light site surfaces. */
export function accentOnLight(accent: string) {
  return readableOn(accent, LIGHT_SURFACE, BLACK, "#111111");
}

function inkOn(fill: string) {
  return contrastRatio(fill, "#111111") >= contrastRatio(fill, "#ffffff") ? "#111111" : "#ffffff";
}

const RADIUS_VALUES: Record<string, { card: string; button: string }> = {
  sharp: { card: "2px", button: "2px" },
  normal: { card: "12px", button: "8px" },
  rounded: { card: "24px", button: "999px" }
};

function hexColor(value: unknown, fallback: string) {
  return typeof value === "string" && /^#[0-9a-f]{6}$/.test(value) ? value : fallback;
}

// CSS custom properties for the chosen theme. Inputs are sanitized hex colors
// and enumerated radius names, so the generated CSS cannot carry injection.
export function buildThemeCss(theme: FieldValues) {
  const accent = hexColor(theme.accent, DEFAULT_ACCENT);
  const button = hexColor(theme.button, DEFAULT_BUTTON);
  const radius = RADIUS_VALUES[String(theme.radius)] ?? RADIUS_VALUES.normal;
  const onAccent = inkOn(accent);
  const onButton = inkOn(button);
  const onLight = accentOnLight(accent);
  const onDark = accentOnDark(accent);
  // A button that would vanish into the accent band switches to the band's ink.
  const bandButton = contrastRatio(accent, button) >= 1.8 ? button : onAccent;
  // --accent is for text, icons and rules and is always readable on the page.
  // --accent-fill and --button are the exact chosen colours; they are only used
  // behind --on-accent and --on-button text.
  const shared = `--accent-fill:${accent};--on-accent:${onAccent};--accent-on-dark:${onDark};`
    + `--button:${button};--on-button:${onButton};--button-hover:${mix(button, onButton === "#111111" ? BLACK : WHITE, 0.1)};`
    + `--band-button:${bandButton};--on-band-button:${inkOn(bandButton)};`
    + `--radius-card:${radius.card};--radius-button:${radius.button};`;
  return `:root,html[data-theme="light"]{${shared}--accent:${onLight};--focus:${onLight};--accent-soft:${mix(accent, WHITE, 0.9)};}`
    + `html[data-theme="dark"]{${shared}--accent:${onDark};--focus:${onDark};--accent-soft:${mix(accent, BLACK, 0.55)};}`;
}

// ---------------------------------------------------------------------------
// Helpers for the editor

export function newSectionId(type: SectionType, existing: readonly string[]) {
  const base = type.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
  for (let index = 1; index < 1000; index += 1) {
    const candidate = index === 1 ? base : `${base}-${index}`;
    if (!existing.includes(candidate)) return candidate;
  }
  return `${base}-${Date.now().toString(36)}`;
}

export function emptyFieldValues(fields: readonly FieldSpec[]): FieldValues {
  const output: FieldValues = {};
  for (const field of fields) {
    switch (field.kind) {
      case "select": output[field.key] = field.options[0]?.value ?? ""; break;
      case "boolean": output[field.key] = false; break;
      case "color": output[field.key] = field.initial; break;
      case "strings":
      case "choices": output[field.key] = []; break;
      case "list": output[field.key] = Array.from({ length: field.minItems }, () => emptyFieldValues(field.fields)); break;
      default: output[field.key] = "";
    }
  }
  return output;
}
