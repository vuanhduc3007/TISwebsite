import { saveCompanySettingsAction } from "@/app/(admin)/admin/actions/settings";
import { CompanySettingsForm } from "@/components/admin/company-settings-form";
import { MigrationPendingNotice } from "@/components/admin/migration-pending-notice";
import { getSiteSettingsTableReady } from "@/lib/admin/repository";
import { requireAdmin } from "@/lib/admin/session";
import { COMPANY_SETTING_FIELDS } from "@/lib/company-settings-contract";
import { getCompanySettingValues } from "@/lib/site-content-repository";

export default async function SettingsPage() {
  await requireAdmin(["owner"]);
  const ready = await getSiteSettingsTableReady();
  const values = await getCompanySettingValues();
  return (
    <>
      <header className="admin-page-header"><div><p className="admin-eyebrow">Cấu hình</p><h1>Thông tin công ty</h1></div></header>
      {ready ? (
        <section className="admin-panel">
          <CompanySettingsForm
            action={saveCompanySettingsAction}
            fields={COMPANY_SETTING_FIELDS.map((field) => ({ key: field.key, label: field.label, maxLength: field.maxLength, value: values[field.key] }))}
          />
        </section>
      ) : <MigrationPendingNotice />}
    </>
  );
}
