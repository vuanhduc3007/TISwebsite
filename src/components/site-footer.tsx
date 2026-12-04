import Image from "next/image";
import Link from "next/link";
import { navigation } from "@/content/site";
import { getCompanyInfo } from "@/lib/site-content-repository";
import { telHref } from "@/lib/company-settings-contract";

export async function SiteFooter() {
  const company = await getCompanyInfo();
  return (
    <footer className="site-footer border-t border-[var(--line)] flex flex-col justify-center py-12">
      <div className="site-shell grid gap-8 md:grid-cols-[1.35fr_.65fr] md:items-start">
        <div>
          <Link className="brand" href="/" aria-label="TIS - Trang chủ">
            <Image src="/brand/tis-logo-v2.png" alt="TIS" width={140} height={76} className="w-auto h-16 object-contain" />
          </Link>
          <p className="mt-4 max-w-md text-base leading-6 text-[var(--ink-muted)]">
            {company.legalNameVN}
          </p>
          <div className="mt-3 grid gap-1 text-base text-[var(--ink-muted)]">
            <p>{company.hq.address}</p>
            <p>
              <a href={telHref(company.hotline)} className="hover:text-[var(--accent)] transition-colors">{company.hotline}</a>
              {" "}
              <span className="mx-1 text-[var(--line)]">|</span>
              {" "}
              <a href={`mailto:${company.email}`} className="hover:text-[var(--accent)] transition-colors">{company.email}</a>
            </p>
          </div>
        </div>
        <div className="w-full h-[200px] md:h-[260px] rounded-xl overflow-hidden ring-1 ring-[var(--line)] shadow-sm hover:shadow-md transition-shadow">
          <iframe 
            src="https://maps.google.com/maps/embed?origin=mfe&pb=!1m3!2m1!1zU-G7kSAyMiwgbmfDtSAzMTgvODAsIHBo4buRIE5n4buNYyBUcsOsLCBwaMaw4budbmcgTG9uZyBCacOqbiwgSMOgIE7hu5lp!6i15" 
            width="100%" 
            height="100%" 
            style={{ border: 0 }} 
            allowFullScreen 
            loading="lazy" 
            referrerPolicy="no-referrer-when-downgrade"
            title="Bản đồ vị trí Công ty TIS"
          ></iframe>
        </div>
      </div>
      <div className="site-shell mt-8 text-sm text-[var(--ink-muted)]">© {new Date().getFullYear()} Công ty TIS. MST 0106229287. Chất lượng - Uy tín - Hiệu quả.</div>
    </footer>
  );
}
