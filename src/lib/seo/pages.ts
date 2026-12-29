import type { Metadata } from "next";
import type { PageKey } from "@/lib/page-builder/schema";
import type { Crumb } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";

type PageSeo = { title: string; absoluteTitle?: boolean; description: string; crumb: Crumb; parent?: PageKey; service?: string };

// Search titles and descriptions. They are separate from the visible headings
// so an edit in Admin › Giao diện trang cannot blank them out.
export const PAGE_SEO: Record<PageKey, PageSeo> = {
  home: {
    title: "TIS Solar | Lắp đặt điện mặt trời mái nhà trọn gói tại miền Bắc", absoluteTitle: true,
    description: "Công ty TIS khảo sát, thiết kế và thi công điện mặt trời mái nhà cho gia đình, chợ, nhà xưởng tại Hà Nội, Bắc Ninh, Lào Cai. Hoạt động từ năm 2013.",
    crumb: { label: "Trang chủ", path: "/" }
  },
  about: {
    title: "Giới thiệu công ty và năng lực thi công",
    description: "Công ty Cổ phần Thương mại và Dịch vụ Tin học Viễn thông TIS, thành lập năm 2013 tại Hà Nội: 15 kỹ sư, hơn 30 kỹ thuật viên, thi công điện mặt trời, cơ điện và CNTT.",
    crumb: { label: "Giới thiệu", path: "/about" }
  },
  solutions: {
    title: "Giải pháp điện mặt trời, cơ điện và CNTT",
    description: "Ba nhóm giải pháp của TIS: điện mặt trời mái nhà kèm lưu trữ, hạ tầng công nghệ thông tin và hệ thống cơ điện, HVAC cho công trình tại Việt Nam.",
    crumb: { label: "Giải pháp", path: "/giai-phap" }
  },
  solar: {
    title: "Lắp đặt điện mặt trời mái nhà trọn gói",
    description: "Khảo sát, thiết kế, thi công điện mặt trời mái nhà: chọn hệ hòa lưới hay hybrid, cần bao nhiêu m² mái, sản lượng mỗi năm và quy định bán điện dư mới nhất.",
    crumb: { label: "Điện mặt trời mái nhà", path: "/giai-phap/dien-mat-troi-mai-nha" }, parent: "solutions",
    service: "Lắp đặt điện mặt trời mái nhà"
  },
  it: {
    title: "Thi công hạ tầng mạng, camera, một cửa điện tử",
    description: "TIS lắp đặt mạng LAN, Wi-Fi, tổng đài, âm thanh, camera và thiết bị một cửa điện tử cho cơ quan nhà nước, trường học, tòa nhà tại Hà Nội và Lào Cai.",
    crumb: { label: "Công nghệ thông tin", path: "/giai-phap/cong-nghe-thong-tin" }, parent: "solutions",
    service: "Thi công hạ tầng công nghệ thông tin"
  },
  me: {
    title: "Thi công cơ điện M&E và điều hòa trung tâm HVAC",
    description: "Thiết kế, thi công hệ thống điện, tủ điện và điều hòa trung tâm HVAC cho tòa nhà văn phòng, thương mại. Xem dự án cơ điện tòa nhà Hàng Bài, Hà Nội.",
    crumb: { label: "Cơ điện", path: "/giai-phap/co-dien" }, parent: "solutions",
    service: "Thi công hệ thống cơ điện và HVAC"
  },
  products: {
    title: "Tấm pin, inverter, pin lưu trữ điện mặt trời",
    description: "Danh mục thiết bị điện mặt trời của TIS: tấm pin, inverter hòa lưới và hybrid, pin lưu trữ lithium, phụ kiện từ Deye, Solis, Growatt, Jinko, LONGi, Dyness.",
    crumb: { label: "Sản phẩm", path: "/products" }
  },
  projects: {
    title: "Dự án điện mặt trời, CNTT và cơ điện đã thực hiện",
    description: "Các dự án của TIS tại Hà Nội, Bắc Ninh, Lào Cai: điện mặt trời Chợ Kim Tân, Chợ Ngã Tư Dâu, một cửa điện tử, HVAC. Có giá trị và ngày ký hợp đồng.",
    crumb: { label: "Dự án", path: "/projects" }
  },
  contact: {
    title: "Liên hệ tư vấn và báo giá",
    description: "Liên hệ Công ty TIS để khảo sát, báo giá điện mặt trời, cơ điện, công nghệ thông tin. Hotline 0988 761 315, văn phòng tại Long Biên và Phúc Lợi, Hà Nội.",
    crumb: { label: "Liên hệ", path: "/contact" }
  }
};

export function pageCrumbs(page: PageKey): Crumb[] {
  const { crumb, parent } = PAGE_SEO[page];
  return parent ? [PAGE_SEO[parent].crumb, crumb] : [crumb];
}

export function layoutPageMetadata(page: PageKey): Metadata {
  const { title, absoluteTitle, description, crumb } = PAGE_SEO[page];
  return pageMetadata({ title, absoluteTitle, description, path: crumb.path });
}
