# TIS Admin CMS

## Production rollout order

1. Back up the MySQL database and verify the restore procedure.
2. Review `sql/migrations/001_admin_cms.sql` and schedule a low-traffic maintenance window.
3. Deploy environment variables and Cloudinary credentials.
4. Run the read-only check: `npm run db:preflight:admin`.
5. Set `CONFIRM_ADMIN_MIGRATION` to the exact `MYSQL_DATABASE` value, then run `npm run db:migrate:admin` once. Remove the confirmation afterward.
6. Set temporary `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `CONFIRM_ADMIN_CREATE` (also exactly `MYSQL_DATABASE`); run `npm run admin:create`, then remove all three values.
7. Deploy the application and verify `/admin/login` over HTTPS.

Do not use `npm run db:init` in production. It drops and reseeds content tables.

## One-time owner password recovery

If the sole production owner loses their password and has no valid owner session, the
authenticated `/admin/users` password update cannot be used. `admin:create` is
bootstrap-only and must not be rerun. The guarded recovery command is
`npm run admin:recover-owner`; it must be run only at a separately approved
production recovery checkpoint, after verifying the backup and target database.

Set `MYSQL_DATABASE` to the approved production database for that deployment
(Vibe Host: `cong_ty_co_phan_thuong_mai_va_dich_vu_ti`; VPS: `solar_shop`; see
`scripts/production-database-targets.mjs`), `CONFIRM_ADMIN_PASSWORD_RESET` to
exactly the same value, `ADMIN_EMAIL` to the existing active owner's email, and a new 12–256 character
`ADMIN_RECOVERY_PASSWORD` in a temporary, Git-ignored environment. Never pass
the password as a CLI argument or put it in source. The command refuses a
missing/ambiguous owner, missing bootstrap audit or migration, or a second recovery for the same
owner. It hashes using the application password function, updates the existing
account, revokes its sessions, and writes `owner_password_recovery` audit in one
transaction. It prints no password or hash. Remove all three temporary recovery
variables afterward. Verify the audit, login, and session revocation before
resuming the rollout. Unit tests run with `npm run test:admin-recovery` and do
not connect to a database.

The recovery is one-time per owner: after it succeeds, a later forgotten
password must be reset by another owner in `/admin/users`, or the owner changes
it themselves in `/admin/account` while still logged in. Create a second owner
account early so this situation does not recur.

## Vibe Host: migrations 002/003/004 and owner recovery via the temporary endpoint

The Vibe Host database has no external connection, so the CLI commands above
cannot reach it. `POST /api/internal/maintenance` runs the same guarded logic
inside the deployed app. It returns 404 unless `ADMIN_MAINTENANCE_TOKEN`
(32–256 random characters) is set, and `production:config-check` reports
BLOCKED while that token remains.

1. Confirm the latest automatic MySQL backup in Vibe Host succeeded.
2. In Vibe Host environment settings, add (yourself, never in chat or Git):
   - `ADMIN_MAINTENANCE_TOKEN`: a new random value.
   - For owner recovery only: `ADMIN_EMAIL` (existing owner email),
     `ADMIN_RECOVERY_PASSWORD` (new 12–256 character password) and
     `CONFIRM_ADMIN_PASSWORD_RESET=cong_ty_co_phan_thuong_mai_va_dich_vu_ti`.
3. Deploy the commit containing the endpoint, then run from your own terminal:

   ```text
   curl -X POST https://tissolar.vn/api/internal/maintenance -H "Authorization: Bearer <token>" -H "Content-Type: application/json" -d "{\"action\":\"migrate-content\"}"
   curl -X POST https://tissolar.vn/api/internal/maintenance -H "Authorization: Bearer <token>" -H "Content-Type: application/json" -d "{\"action\":\"recover-owner\"}"
   ```

   Expected: `{"ok":true,"status":"applied","seededSupportTopics":6,"pageLayouts":"applied"}`
   (or `already_applied`) and `{"ok":true,"status":"owner_password_recovered"}`.
   The same `migrate-content` action also applies `003_page_layouts`; run it
   again after deploying the page builder even if 002 was already applied.
   A refusal returns a code such as `OWNER_NOT_UNIQUE_ACTIVE_MATCH`
   (email does not match the single active owner) without changing data.
4. Log in at `/admin/login` with the new password. Check `/admin/audit-logs`
   for `content_migration` and `owner_password_recovery`.
5. Remove `ADMIN_MAINTENANCE_TOKEN`, `ADMIN_EMAIL`, `ADMIN_RECOVERY_PASSWORD`
   and `CONFIRM_ADMIN_PASSWORD_RESET` from Vibe Host and redeploy. Delete the
   route `src/app/api/internal/maintenance` in a follow-up commit.

Migration `002_admin_content` only adds `contact_messages`, `support_topics`
and `site_settings` (`CREATE TABLE IF NOT EXISTS`), seeds the six built-in
support topics when that table is empty, then records the version. It is safe
to repeat. Until it runs, public pages use built-in content and the new admin
screens show a "migration pending" notice; contact requests still try email.

Migration `003_page_layouts` adds `page_layouts` (one row per editable area:
draft and published JSON) and `page_layout_revisions` (the last 20 publishes
per area). It needs 002, is idempotent and records its version last. Until it
runs, every public page renders the built-in design and `/admin/pages` shows a
"migration pending" notice.

Migration `004_verified_specs` replaces the machine-guessed product
descriptions and specifications with the figures in `data/product-specs.json`,
each compared with a manufacturer document. It needs 003 and runs through the
same `migrate-content` action. It adds `products.specs_source_url` and
`products.specs_verified_at`, and `product_specs_backup` with the old values.

- Only products whose id and name both match the file, and that have no
  `create`/`update` entry in the audit log, are changed. The response lists the
  skipped ids in `nameChanged` and `editedInAdmin`.
- The public site shows a description and specifications only when
  `specs_verified_at` is set. Before 004 has run the pages work and ask the
  visitor to request the datasheet instead.
- In `/admin/products`, the "Đã đối chiếu datasheet" box sets or clears that mark.
- Only links on a manufacturer's own domain are shown to visitors
  (`src/lib/spec-source.ts`); other sources stay visible in the Admin.

To undo it, run this against the intended database after a backup:

```sql
UPDATE products p JOIN product_specs_backup b ON b.product_id = p.id
SET p.description = b.description, p.specifications = b.specifications,
    p.specs_source_url = NULL, p.specs_verified_at = NULL;
```

## Search engines and AI answers

- Titles, descriptions and canonical addresses: `src/lib/seo/pages.ts` for the
  fixed pages, `metadata.ts` for the shared builder.
- Structured data: `src/lib/seo/json-ld.ts`. It must only repeat what the page
  shows; a hidden price is never exported.
- `src/app/sitemap.ts` reads the database on request, so new products, projects
  and support articles appear without a deploy.
- Old product addresses (`/products/san-pham-<id>`) redirect permanently to the
  named address. Changing a product slug in the Admin also redirects.
- `src/lib/project-image.ts` swaps stored pictures that did not fit their
  project for pictures in `public/images/projects/minh_hoa` (CC0, sources in its
  README). They are captioned "Ảnh minh họa" and stay out of structured data;
  uploading a real photo in the Admin replaces them.
- The visual design is the owner's approved one. New public pages reuse its
  blocks (blueprint header, content panels, contact band); do not rearrange it.

## Page builder (`/admin/pages`, owner only)

The customer asked for the owner to change page presentation, not only content.
Editable areas: theme (accent colour, corner radius), header (logo, menu items,
hotline, CTA), footer (description, contact lines, Google Maps embed,
copyright) and the Home, About, Solutions (4 pages), Products, Projects and Contact pages.

- A page is an ordered list of blocks from a fixed library (hero, page header,
  cards, stats, text, columns, checklist, image + text, call to action, company
  info, team, partners, questions). Each block has a few presentation variants and, where
  it makes sense, a background tone (page, light grey, dark, accent) and
  spacing. The product catalogue, project grid and contact form are fixed
  blocks of their pages: they can be moved and restyled but not removed.
- Edits are saved as a draft. "Xem trước" turns on Next.js draft mode for the
  signed-in owner and opens the real page with the draft; public visitors keep
  seeing the published version until "Xuất bản". Each publish is kept as a
  revision that can be restored into the draft; "Khôi phục thiết kế mặc định"
  returns to the original design in `src/lib/page-builder/defaults.ts`.
- Safety: the browser sends JSON that the server re-validates against the same
  schema (`src/lib/page-builder/schema.ts`): known block types and fields only,
  length limits, links limited to `/`, `#`, `https://`, `tel:` and `mailto:`,
  images limited to files under `/images` or `/brand` and Cloudinary uploads,
  map embeds limited to the Google Maps origins allowed by CSP, colours limited
  to `#RRGGBB`. No HTML or CSS is stored. Stored layouts are validated again on
  read; an invalid one falls back to the built-in design instead of breaking the
  site. Saves use optimistic versioning, so two tabs cannot silently overwrite
  each other. Every save, publish, restore and upload is in the audit log.
- Page images uploaded here go to `<MEDIA_STORAGE_PREFIX>/pages`. The Cloudinary
  reconcile script deliberately ignores that folder, because old revisions may
  still reference an image; remove unused page images manually if needed.

## Admin features

| Screen | Roles | Purpose |
| --- | --- | --- |
| `/admin` | owner, editor | Counts, including new contact messages |
| `/admin/products`, `/admin/projects`, `/admin/categories` | owner, editor (hard delete: owner) | Catalogue and project content |
| `/admin/support` | owner, editor (delete: owner) | Technical support articles shown on `/news` |
| `/admin/messages` | owner, editor (delete: owner) | Contact form inbox; saved even when SMTP is missing |
| `/admin/trash` | owner, editor (hard delete: owner) | Restore soft-deleted products/projects (restored as draft) |
| `/admin/pages` | owner | Page builder: theme, header, footer and page layouts with draft, preview, publish and revisions |
| `/admin/settings` | owner | Company name, tax code, representative, hotline, email, addresses used across the site |
| `/admin/account` | owner, editor | Change own password (signs out all of that user's sessions) |
| `/admin/audit-logs` | owner | Filter by action, resource, actor email and date; 50 per page |
| `/admin/users` | owner | Create accounts, change role, activate/deactivate, reset password |

## Required production environment

- Existing `MYSQL_*` and `SMTP_*` variables.
- `MYSQL_SSL=true` for a remote database; provide `MYSQL_SSL_CA` when the provider requires its CA.
- `SESSION_SECRET`: long random secret.
- `AUDIT_HASH_SECRET`: separate long random secret.
- Trusted proxy (production login/contact/Admin mutations fail closed without it):
  - Vibe Host: `TRUSTED_PROXY_MODE=vibe-host`, `TRUSTED_PROXY_IP_HEADER=x-real-ip`, and **no** `TRUSTED_PROXY_SECRET`.
  - VPS/Nginx: `TRUSTED_PROXY_MODE=token`, `TRUSTED_PROXY_IP_HEADER=x-real-ip` (or another single-address header the edge overwrites), and a distinct 32–256 character `TRUSTED_PROXY_SECRET` injected by the proxy as `X-TIS-Proxy-Token`. See `docs/production-hardening.md`.
- `MEDIA_PROVIDER=cloudinary`.
- `MEDIA_STORAGE_PREFIX=tiscms-production` (required exactly by `npm run production:config-check`); test/staging must use a different prefix.
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`.
- `ENABLE_HSTS=true` only after HTTPS is verified on the domain and every subdomain.
- Valid `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, a verified sender `SMTP_FROM`, and `CONTACT_EMAIL` (both `SMTP_FROM` and `CONTACT_EMAIL` are required in production; `SMTP_REPLY_TO` is optional); set `SMTP_SECURE=true` for implicit TLS when needed.

Local development may use `MEDIA_PROVIDER=local`; uploads then go to `public/images/admin-uploads`. This mode is intentionally rejected in production.

## Roles

- `owner`: content management plus account management and permanent deletion.
- `editor`: Product, Project and Category management, media upload and publish/unpublish.

Every Server Action checks the database-backed session and role again. Proxy protection is only an early redirect and is not the authorization boundary.

MySQL makes each DDL statement atomic, but not this whole multi-statement migration. The final migration-history record distinguishes a complete run. If the runner stops partway, do not blindly rerun it: keep the backup, run the preflight again, and inspect the partial schema first.

## Cloudinary staging verification and reconciliation

Use only a staging Cloudinary account and a prefix beginning with `tiscms-e2e-test`, then run `npm run media:e2e`. The test uploads JPEG/PNG/WebP assets, checks server-controlled public IDs, repeated deletion, failure handling, an ambiguous-result simulation, batch cleanup, and removes every asset it created.

`npm run media:reconcile` is dry-run by default. It compares Cloudinary assets under `MEDIA_STORAGE_PREFIX` with storage keys still referenced by Product and Project records. To delete old unreferenced assets, set `CONFIRM_MEDIA_RECONCILE` to exactly the same prefix and run `npm run media:reconcile -- --delete`. Production assets younger than 15 minutes are never selected, which avoids racing an upload that is still completing.

`001_admin_cms` is a one-time migration. After `admin_schema_migrations` records the version, another `db:migrate:admin` invocation with the required database confirmation exits successfully (`0`) and prints `Admin CMS migration was already applied; no statements executed.` It does not execute the SQL again. This is a guarded no-op, not a repeatable SQL migration.
