// Datasheets are sometimes only available as a copy on another dealer's site.
// Those links are kept for the Admin, but visitors are only sent to a maker.
const MANUFACTURER_DOMAINS = [
  "deyeinverter.com", "solisinverters.com", "senergytec.com", "lvtopsun.com", "dyness.com",
  "growatt.com", "hypon.com", "hinaess.com", "luxpowertek.com", "huawei.com", "jinkosolar.com",
  "naradaeurope.com", "longi.com", "osdasol.com", "ae-solar.com", "invt.com", "solaxpower.com"
];

export function publicSpecSource(value: string | null | undefined): string | null {
  if (!value) return null;
  let url: URL;
  try { url = new URL(value); } catch { return null; }
  if (url.protocol !== "https:") return null;
  return MANUFACTURER_DOMAINS.some((domain) => url.hostname === domain || url.hostname.endsWith(`.${domain}`)) ? url.toString() : null;
}
