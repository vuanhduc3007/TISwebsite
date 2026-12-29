"use client";

import { useId, useRef, useState } from "react";
import { IconArrowDown, IconArrowUp, IconPlus, IconTrash } from "@tabler/icons-react";
import { SECTION_ICONS } from "@/components/page-sections/section-icon";
import {
  contrastRatio,
  emptyFieldValues,
  ICON_KEYS,
  ICON_LABELS,
  type FieldSpec,
  type FieldValues,
  type IconKey
} from "@/lib/page-builder/schema";

export type UploadImage = (file: File) => Promise<{ ok: true; url: string } | { ok: false; error: string }>;
export type FieldContext = { images: readonly string[]; upload: UploadImage };

const LINK_SUGGESTIONS = ["/", "/about", "/giai-phap", "/giai-phap/dien-mat-troi-mai-nha", "/giai-phap/cong-nghe-thong-tin", "/giai-phap/co-dien", "/products", "/projects", "/news", "/contact", "#contact"];
const ACCENT_PRESETS = ["#0b6b3a", "#fdc800", "#f59e0b", "#ea580c", "#dc2626", "#16a34a", "#0f766e", "#0ea5e9", "#2563eb", "#7c3aed", "#183153"];

function move<T>(list: readonly T[], from: number, to: number) {
  if (to < 0 || to >= list.length) return [...list];
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

function asString(value: unknown) {
  return typeof value === "string" ? value : "";
}

function IconButton({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: React.ReactNode }) {
  return (
    <button type="button" className="pe-icon-button" onClick={onClick} disabled={disabled} aria-label={label} title={label}>
      {children}
    </button>
  );
}

function ImageField({ field, value, onChange, context }: { field: FieldSpec; value: string; onChange: (value: string) => void; context: FieldContext }) {
  const [showGallery, setShowGallery] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const id = useId();

  async function upload(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const result = await context.upload(file);
      if (result.ok) onChange(result.url);
      else setError(result.error);
    } catch {
      setError("Không thể tải ảnh lên. Ảnh tối đa 8 MB, định dạng JPEG, PNG hoặc WebP.");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div className="pe-field pe-image-field">
      <label htmlFor={id}><span>{field.label}</span></label>
      <div className="pe-image-row">
        <div className="pe-image-thumb" style={value ? { backgroundImage: `url("${value.replace(/"/g, "")}")` } : undefined} aria-hidden="true" />
        <div className="pe-fields">
          <input id={id} value={value} onChange={(event) => onChange(event.target.value)} placeholder="/images/... hoặc ảnh đã tải lên" />
          <div className="pe-image-actions">
            <button type="button" className="admin-button" onClick={() => setShowGallery((open) => !open)} aria-expanded={showGallery}>
              {showGallery ? "Đóng thư viện" : "Chọn từ thư viện"}
            </button>
            <button type="button" className="admin-button" onClick={() => fileRef.current?.click()} disabled={busy}>
              {busy ? "Đang tải…" : "Tải ảnh mới"}
            </button>
            {value ? <button type="button" className="admin-button admin-button-danger" onClick={() => onChange("")}>Bỏ ảnh</button> : null}
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(event) => upload(event.target.files?.[0])} />
          </div>
        </div>
      </div>
      {error ? <p className="admin-error" role="alert">{error}</p> : null}
      {showGallery ? (
        <div className="pe-gallery" role="listbox" aria-label="Ảnh có sẵn trên website">
          {context.images.map((image) => (
            <button
              key={image}
              type="button"
              aria-pressed={image === value}
              title={image}
              style={{ backgroundImage: `url("${image}")` }}
              onClick={() => { onChange(image); setShowGallery(false); }}
            >
              <span className="sr-only">{image}</span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function ColorField({ field, value, onChange }: { field: Extract<FieldSpec, { kind: "color" }>; value: string; onChange: (value: string) => void }) {
  const valid = /^#[0-9a-f]{6}$/i.test(value);
  const onAccent = valid && contrastRatio(value, "#000000") >= contrastRatio(value, "#ffffff") ? "#111111" : "#ffffff";
  const ratio = valid ? contrastRatio(value, onAccent) : 0;
  const onLight = valid ? contrastRatio(value, "#ffffff") : 0;
  return (
    <div className="pe-field">
      <span>{field.label}</span>
      <div className="pe-color-row">
        <input type="color" value={valid ? value : field.initial} onChange={(event) => onChange(event.target.value)} aria-label="Chọn màu" />
        <input type="text" value={value} onChange={(event) => onChange(event.target.value.trim())} maxLength={7} aria-label="Mã màu" />
        {ACCENT_PRESETS.map((preset) => (
          <button key={preset} type="button" className="pe-swatch" style={{ background: preset }} aria-pressed={preset === value.toLowerCase()} aria-label={`Màu ${preset}`} onClick={() => onChange(preset)} />
        ))}
      </div>
      {valid ? (
        <div className="pe-color-row">
          <span className="ps-preview-chip" style={{ display: "inline-flex", padding: "8px 14px", borderRadius: 10, background: value, color: onAccent, fontWeight: 800 }}>Nút mẫu</span>
          <span className="pe-contrast">
            Chữ trên nút: {onAccent === "#ffffff" ? "trắng" : "đen"} (tương phản {ratio.toFixed(1)}:1{ratio < 4.5 ? " – hơi thấp" : ""}).
            {onLight < 3 ? " Khi dùng làm chữ trên nền trắng, website tự làm đậm màu này." : ""}
          </span>
        </div>
      ) : <small className="admin-error">Màu phải có dạng #RRGGBB.</small>}
      {field.help ? <small>{field.help}</small> : null}
    </div>
  );
}

function IconField({ field, value, onChange }: { field: FieldSpec; value: string; onChange: (value: string) => void }) {
  return (
    <div className="pe-field">
      <span>{field.label}</span>
      <div className="pe-icon-picker" role="group" aria-label={field.label}>
        <button type="button" aria-pressed={!value} title="Không dùng biểu tượng" onClick={() => onChange("")}>–</button>
        {ICON_KEYS.map((key) => {
          const Icon = SECTION_ICONS[key as IconKey];
          return (
            <button key={key} type="button" aria-pressed={value === key} title={ICON_LABELS[key]} aria-label={ICON_LABELS[key]} onClick={() => onChange(key)}>
              <Icon size={20} stroke={1.6} aria-hidden="true" />
            </button>
          );
        })}
      </div>
    </div>
  );
}

function StringsField({ field, value, onChange }: { field: Extract<FieldSpec, { kind: "strings" }>; value: string[]; onChange: (value: string[]) => void }) {
  return (
    <div className="pe-list">
      <div className="pe-list-header">
        <span>{field.label}</span>
        <button type="button" className="admin-button" disabled={value.length >= field.maxItems} onClick={() => onChange([...value, ""])}>
          <IconPlus size={16} aria-hidden="true" /> Thêm {field.itemLabel.toLowerCase()}
        </button>
      </div>
      {value.map((item, index) => (
        <div className="pe-list-item-header" key={index}>
          <input value={item} maxLength={field.itemMax} onChange={(event) => onChange(value.map((entry, position) => position === index ? event.target.value : entry))} aria-label={`${field.itemLabel} ${index + 1}`} />
          <span className="pe-icon-buttons">
            <IconButton label="Lên" disabled={index === 0} onClick={() => onChange(move(value, index, index - 1))}><IconArrowUp size={16} /></IconButton>
            <IconButton label="Xuống" disabled={index === value.length - 1} onClick={() => onChange(move(value, index, index + 1))}><IconArrowDown size={16} /></IconButton>
            <IconButton label="Xoá" onClick={() => onChange(value.filter((_, position) => position !== index))}><IconTrash size={16} /></IconButton>
          </span>
        </div>
      ))}
    </div>
  );
}

function ListField({ field, value, onChange, context }: { field: Extract<FieldSpec, { kind: "list" }>; value: FieldValues[]; onChange: (value: FieldValues[]) => void; context: FieldContext }) {
  return (
    <div className="pe-list">
      <div className="pe-list-header">
        <span>{field.label} ({value.length}/{field.maxItems})</span>
        <button type="button" className="admin-button" disabled={value.length >= field.maxItems} onClick={() => onChange([...value, emptyFieldValues(field.fields)])}>
          <IconPlus size={16} aria-hidden="true" /> Thêm {field.itemLabel.toLowerCase()}
        </button>
      </div>
      {value.map((item, index) => (
        <div className="pe-list-item" key={index}>
          <div className="pe-list-item-header">
            <span>{field.itemLabel} {index + 1}</span>
            <span className="pe-icon-buttons">
              <IconButton label="Lên" disabled={index === 0} onClick={() => onChange(move(value, index, index - 1))}><IconArrowUp size={16} /></IconButton>
              <IconButton label="Xuống" disabled={index === value.length - 1} onClick={() => onChange(move(value, index, index + 1))}><IconArrowDown size={16} /></IconButton>
              <IconButton label="Xoá" disabled={value.length <= field.minItems} onClick={() => onChange(value.filter((_, position) => position !== index))}><IconTrash size={16} /></IconButton>
            </span>
          </div>
          <FieldsEditor fields={field.fields} values={item} context={context} onChange={(next) => onChange(value.map((entry, position) => position === index ? next : entry))} />
        </div>
      ))}
    </div>
  );
}

function FieldEditor({ field, value, onChange, context }: { field: FieldSpec; value: unknown; onChange: (value: unknown) => void; context: FieldContext }) {
  const id = useId();
  const help = field.help ? <small>{field.help}</small> : null;
  switch (field.kind) {
    case "text":
      return (
        <label className="pe-field" htmlFor={id}>
          <span>{field.label}{field.required ? " *" : ""}</span>
          <input id={id} value={asString(value)} maxLength={field.max} placeholder={field.placeholder} onChange={(event) => onChange(event.target.value)} />
          {help}
        </label>
      );
    case "textarea":
      return (
        <label className="pe-field" htmlFor={id}>
          <span>{field.label}{field.required ? " *" : ""}</span>
          <textarea id={id} value={asString(value)} maxLength={field.max} rows={field.rows ?? 3} onChange={(event) => onChange(event.target.value)} />
          {help}
        </label>
      );
    case "href":
    case "mapUrl":
      return (
        <label className="pe-field" htmlFor={id}>
          <span>{field.label}{field.kind === "href" && field.required ? " *" : ""}</span>
          <input id={id} value={asString(value)} list={field.kind === "href" ? `${id}-links` : undefined} onChange={(event) => onChange(event.target.value.trim())} placeholder={field.kind === "href" ? "/contact, #contact, https://…, tel:…" : "https://www.google.com/maps/embed?pb=…"} />
          {field.kind === "href" ? <datalist id={`${id}-links`}>{LINK_SUGGESTIONS.map((link) => <option key={link} value={link} />)}</datalist> : null}
          {help}
        </label>
      );
    case "image":
      return <ImageField field={field} value={asString(value)} onChange={onChange} context={context} />;
    case "icon":
      return <IconField field={field} value={asString(value)} onChange={onChange} />;
    case "select":
      return (
        <label className="pe-field" htmlFor={id}>
          <span>{field.label}</span>
          <select id={id} value={asString(value)} onChange={(event) => onChange(event.target.value)}>
            {field.options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
          {help}
        </label>
      );
    case "boolean":
      return (
        <label className="admin-checkbox">
          <input type="checkbox" checked={value === true} onChange={(event) => onChange(event.target.checked)} />
          <span>{field.label}</span>
        </label>
      );
    case "color":
      return <ColorField field={field} value={asString(value)} onChange={onChange} />;
    case "strings":
      return <StringsField field={field} value={Array.isArray(value) ? value.map(asString) : []} onChange={onChange} />;
    case "choices": {
      const picked = Array.isArray(value) ? value.map(asString) : [];
      return (
        <fieldset className="admin-fieldset">
          <legend>{field.label}</legend>
          <div className="pe-options">
            {field.options.map((option) => (
              <label className="admin-checkbox" key={option.value}>
                <input
                  type="checkbox"
                  checked={picked.includes(option.value)}
                  onChange={(event) => onChange(event.target.checked ? [...picked, option.value] : picked.filter((item) => item !== option.value))}
                />
                <span>{option.label}</span>
              </label>
            ))}
          </div>
        </fieldset>
      );
    }
    case "list":
      return <ListField field={field} value={Array.isArray(value) ? value as FieldValues[] : []} onChange={onChange} context={context} />;
  }
}

export function FieldsEditor({ fields, values, onChange, context }: { fields: readonly FieldSpec[]; values: FieldValues; onChange: (values: FieldValues) => void; context: FieldContext }) {
  return (
    <div className="pe-fields">
      {fields.map((field) => (
        <FieldEditor key={field.key} field={field} value={values[field.key]} context={context} onChange={(value) => onChange({ ...values, [field.key]: value })} />
      ))}
    </div>
  );
}
