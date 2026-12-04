import { company as defaultCompany } from "@/content/company";

// Company details that the owner may edit from /admin/settings. Values that
// were never saved fall back to the defaults in src/content/company.ts.
export const COMPANY_SETTING_FIELDS = [
  { key: "legalNameVN", label: "Tên pháp lý (tiếng Việt)", maxLength: 255, defaultValue: defaultCompany.legalNameVN },
  { key: "legalNameEN", label: "Tên pháp lý (tiếng Anh)", maxLength: 255, defaultValue: defaultCompany.legalNameEN },
  { key: "taxCode", label: "Mã số thuế", maxLength: 32, defaultValue: defaultCompany.taxCode },
  { key: "established", label: "Ngày thành lập (dd/mm/yyyy)", maxLength: 10, defaultValue: defaultCompany.established },
  { key: "representative", label: "Người đại diện", maxLength: 120, defaultValue: defaultCompany.representative },
  { key: "representativeTitle", label: "Chức vụ người đại diện", maxLength: 120, defaultValue: defaultCompany.representativeTitle },
  { key: "motto", label: "Phương châm", maxLength: 255, defaultValue: defaultCompany.motto },
  { key: "hotline", label: "Hotline", maxLength: 40, defaultValue: defaultCompany.hotline },
  { key: "email", label: "Email liên hệ", maxLength: 191, defaultValue: defaultCompany.email },
  { key: "hqAddress", label: "Địa chỉ trụ sở chính", maxLength: 500, defaultValue: defaultCompany.hq.address },
  { key: "officeAddress", label: "Địa chỉ văn phòng giao dịch", maxLength: 500, defaultValue: defaultCompany.office.address }
] as const;

export type CompanySettingKey = (typeof COMPANY_SETTING_FIELDS)[number]["key"];
export type CompanySettingValues = Record<CompanySettingKey, string>;

export type CompanyInfo = {
  name: string;
  legalNameVN: string;
  legalNameEN: string;
  taxCode: string;
  established: string;
  representative: string;
  representativeTitle: string;
  motto: string;
  hotline: string;
  email: string;
  hq: { label: string; address: string };
  office: { label: string; address: string };
};

export function defaultCompanySettingValues(): CompanySettingValues {
  return Object.fromEntries(COMPANY_SETTING_FIELDS.map((field) => [field.key, field.defaultValue])) as CompanySettingValues;
}

export function toCompanyInfo(values: CompanySettingValues): CompanyInfo {
  return {
    name: defaultCompany.name,
    legalNameVN: values.legalNameVN,
    legalNameEN: values.legalNameEN,
    taxCode: values.taxCode,
    established: values.established,
    representative: values.representative,
    representativeTitle: values.representativeTitle,
    motto: values.motto,
    hotline: values.hotline,
    email: values.email,
    hq: { label: defaultCompany.hq.label, address: values.hqAddress },
    office: { label: defaultCompany.office.label, address: values.officeAddress }
  };
}

export function telHref(phone: string) {
  return `tel:${phone.replace(/[^0-9+]/g, "")}`;
}
