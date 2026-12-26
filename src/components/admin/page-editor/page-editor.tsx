"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { IconArrowDown, IconArrowUp, IconCopy, IconEye, IconEyeOff, IconGripVertical, IconPlus, IconTrash } from "@tabler/icons-react";
import type { LayoutActionResult, UploadPageImageResult } from "@/app/(admin)/admin/actions/pages";
import { FieldsEditor, type FieldContext } from "@/components/admin/page-editor/field-editor";
import { sectionTemplate } from "@/lib/page-builder/defaults";
import type { LayoutEditorState, LayoutRevisionSummary } from "@/lib/page-builder/repository";
import {
  addableSectionTypes,
  GLOBAL_CONFIG,
  GLOBAL_FIELDS,
  isPageKey,
  LayoutValidationError,
  MAX_SECTIONS,
  newSectionId,
  PAGE_CONFIG,
  sanitizeLayoutDocument,
  SECTION_SPECS,
  SPACINGS,
  TONES,
  type GlobalDocument,
  type LayoutDocument,
  type LayoutKey,
  type PageDocument,
  type Section,
  type SectionType
} from "@/lib/page-builder/schema";

type Actions = {
  save: (key: string, json: string, baseVersion: number) => Promise<LayoutActionResult>;
  publish: (key: string, json: string, baseVersion: number) => Promise<LayoutActionResult>;
  discard: (key: string, baseVersion: number) => Promise<LayoutActionResult>;
  restore: (key: string, revisionId: number, baseVersion: number) => Promise<LayoutActionResult>;
  reset: (key: string, baseVersion: number) => Promise<LayoutActionResult>;
  upload: (formData: FormData) => Promise<UploadPageImageResult>;
};

type Props = {
  layoutKey: LayoutKey;
  initialState: LayoutEditorState;
  revisions: LayoutRevisionSummary[];
  images: string[];
  actions: Actions;
};

type Notice = { tone: "success" | "error" | "warning"; text: string } | null;

const TONE_SWATCHES: Record<string, string> = {
  default: "var(--admin-swatch-default, #f4f6f8)",
  muted: "#e8edf2",
  dark: "#0f172a",
  accent: "#f5c518"
};

function formatDate(value: string | null) {
  return value ? new Date(value).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" }) : "";
}

function sectionSummary(section: Section) {
  for (const key of ["title", "label", "eyebrow", "description"]) {
    const value = section.data[key];
    if (typeof value === "string" && value.trim()) return value;
  }
  return SECTION_SPECS[section.type].description;
}

function moveItem<T>(list: readonly T[], from: number, to: number) {
  if (to < 0 || to >= list.length || from === to) return [...list];
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

function OptionCards({ name, options, value, onChange, swatches }: { name: string; options: readonly { value: string; label: string }[]; value: string; onChange: (value: string) => void; swatches?: Record<string, string> }) {
  return (
    <div className="pe-options" role="radiogroup">
      {options.map((option) => (
        <label className="pe-option" key={option.value}>
          <input type="radio" name={name} value={option.value} checked={value === option.value} onChange={() => onChange(option.value)} />
          {swatches ? <span className="pe-tone-swatch" style={{ background: swatches[option.value] }} aria-hidden="true" /> : null}
          <span>{option.label}</span>
        </label>
      ))}
    </div>
  );
}

export function PageEditor({ layoutKey, initialState, revisions, images, actions }: Props) {
  const router = useRouter();
  const [document, setDocument] = useState<LayoutDocument>(initialState.document);
  const [draftVersion, setDraftVersion] = useState(initialState.draftVersion);
  const [hasDraft, setHasDraft] = useState(initialState.hasDraft);
  const [dirty, setDirty] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);
  const bannerRef = useRef<HTMLParagraphElement>(null);
  const [pending, startTransition] = useTransition();
  const page = isPageKey(layoutKey) ? (document as PageDocument) : null;
  const [selectedId, setSelectedId] = useState<string | null>(page?.sections[0]?.id ?? null);
  const [showLibrary, setShowLibrary] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dropIndex, setDropIndex] = useState<number | null>(null);

  useEffect(() => {
    // The toolbar is sticky on wide screens, but not on phones: bring errors into view.
    if (notice?.tone === "error") bannerRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [notice]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const context: FieldContext = useMemo(() => ({
    images,
    upload: async (file: File) => {
      const formData = new FormData();
      formData.set("image", file);
      return actions.upload(formData);
    }
  }), [images, actions]);

  function update(next: LayoutDocument) {
    setDocument(next);
    setDirty(true);
    setNotice(null);
  }

  function updateSections(sections: Section[]) {
    update({ sections });
  }

  function validate(): string | null {
    try {
      sanitizeLayoutDocument(layoutKey, document);
      return null;
    } catch (error) {
      return error instanceof LayoutValidationError ? error.message : "Dữ liệu chưa hợp lệ.";
    }
  }

  function applyResult(result: LayoutActionResult, refresh: boolean) {
    if (!result.ok) {
      setNotice({ tone: result.conflict ? "warning" : "error", text: result.error });
      return false;
    }
    setDraftVersion(result.draftVersion);
    setHasDraft(result.hasDraft);
    if (result.document) setDocument(result.document);
    setDirty(false);
    setNotice({ tone: "success", text: result.message });
    if (refresh) router.refresh();
    return true;
  }

  function save(then?: () => void) {
    const problem = validate();
    if (problem) {
      setNotice({ tone: "error", text: problem });
      return;
    }
    startTransition(async () => {
      const result = await actions.save(layoutKey, JSON.stringify(document), draftVersion);
      if (applyResult(result, false)) then?.();
    });
  }

  function preview() {
    const open = () => window.open(`/admin/pages/${layoutKey}/preview`, "_blank", "noopener");
    if (dirty || !hasDraft) save(open);
    else open();
  }

  function publish() {
    const problem = validate();
    if (problem) {
      setNotice({ tone: "error", text: problem });
      return;
    }
    if (!window.confirm("Xuất bản các thay đổi này lên website?")) return;
    startTransition(async () => {
      applyResult(await actions.publish(layoutKey, JSON.stringify(document), draftVersion), true);
    });
  }

  function discard() {
    if (!window.confirm("Bỏ bản nháp và mọi thay đổi chưa xuất bản? Trang sẽ quay về bản đang hiển thị.")) return;
    startTransition(async () => {
      const result = await actions.discard(layoutKey, draftVersion);
      if (result.ok) window.location.reload();
      else applyResult(result, false);
    });
  }

  function reset() {
    if (!window.confirm("Đưa thiết kế mặc định ban đầu vào bản nháp? Bạn vẫn cần bấm Xuất bản để áp dụng.")) return;
    startTransition(async () => {
      applyResult(await actions.reset(layoutKey, draftVersion), false);
      setSelectedId(null);
    });
  }

  function restore(revision: LayoutRevisionSummary) {
    if (dirty && !window.confirm("Bạn có thay đổi chưa lưu. Vẫn khôi phục phiên bản này vào bản nháp?")) return;
    startTransition(async () => {
      applyResult(await actions.restore(layoutKey, revision.id, draftVersion), false);
      setSelectedId(null);
    });
  }

  // ---- sections ----
  const sections = page?.sections ?? [];
  const selectedIndex = sections.findIndex((section) => section.id === selectedId);
  const selected = selectedIndex >= 0 ? sections[selectedIndex] : null;

  function patchSection(id: string, patch: Partial<Section>) {
    updateSections(sections.map((section) => section.id === id ? { ...section, ...patch } : section));
  }

  function addSection(type: SectionType) {
    if (sections.length >= MAX_SECTIONS) return;
    const created = sectionTemplate(type, newSectionId(type, sections.map((section) => section.id)));
    if (!created) return;
    const at = selectedIndex >= 0 ? selectedIndex + 1 : sections.length;
    updateSections([...sections.slice(0, at), created, ...sections.slice(at)]);
    setSelectedId(created.id);
    setShowLibrary(false);
  }

  function duplicateSection(index: number) {
    const source = sections[index];
    if (!source || SECTION_SPECS[source.type].locked || sections.length >= MAX_SECTIONS) return;
    const copy = { ...structuredClone(source), id: newSectionId(source.type, sections.map((section) => section.id)) };
    updateSections([...sections.slice(0, index + 1), copy, ...sections.slice(index + 1)]);
    setSelectedId(copy.id);
  }

  function removeSection(index: number) {
    const section = sections[index];
    if (!section || SECTION_SPECS[section.type].locked) return;
    if (!window.confirm(`Xoá khối "${SECTION_SPECS[section.type].label}"? Có thể khôi phục bằng nút Bỏ bản nháp nếu chưa lưu.`)) return;
    const next = sections.filter((_, position) => position !== index);
    updateSections(next);
    setSelectedId(next[Math.min(index, next.length - 1)]?.id ?? null);
  }

  const banner = notice ? <p ref={bannerRef} className={`pe-banner pe-banner-${notice.tone}`} role={notice.tone === "error" ? "alert" : "status"}>{notice.text}</p> : null;

  const toolbar = (
    <div className="pe-toolbar">
      <div className="pe-status">
        <strong>{dirty ? "Có thay đổi chưa lưu" : hasDraft ? "Bản nháp đã lưu, chưa xuất bản" : "Đang giống bản trên website"}</strong>
        <span>
          {initialState.publishedAt ? `Xuất bản lần cuối ${formatDate(initialState.publishedAt)}${initialState.publishedBy ? ` bởi ${initialState.publishedBy}` : ""}` : "Đang dùng thiết kế mặc định"}
        </span>
      </div>
      <button type="button" className="admin-button" onClick={() => save()} disabled={pending || !dirty}>Lưu nháp</button>
      <button type="button" className="admin-button" onClick={preview} disabled={pending}>Xem trước ↗</button>
      <button type="button" className="admin-button admin-button-primary" onClick={publish} disabled={pending || (!dirty && !hasDraft)}>Xuất bản</button>
      {banner}
    </div>
  );

  const footer = (
    <section className="pe-panel" style={{ marginTop: 22 }}>
      <div className="pe-panel-header">
        <div>
          <h2>Phiên bản và khôi phục</h2>
          <p>Mỗi lần xuất bản được lưu lại (tối đa 20 bản gần nhất).</p>
        </div>
        <div className="admin-row-actions">
          {hasDraft || dirty ? <button type="button" className="admin-button" onClick={discard} disabled={pending}>Bỏ bản nháp</button> : null}
          <button type="button" className="admin-button admin-button-danger" onClick={reset} disabled={pending}>Khôi phục thiết kế mặc định</button>
        </div>
      </div>
      {revisions.length ? (
        <ol className="pe-revisions">
          {revisions.map((revision, index) => (
            <li key={revision.id}>
              <span>{formatDate(revision.createdAt)}{revision.publishedBy ? ` · ${revision.publishedBy}` : ""}{index === 0 ? " · đang hiển thị" : ""}</span>
              <button type="button" className="admin-button" onClick={() => restore(revision)} disabled={pending}>Đưa vào bản nháp</button>
            </li>
          ))}
        </ol>
      ) : <p className="admin-help">Chưa có lần xuất bản nào.</p>}
    </section>
  );

  if (!page) {
    const key = layoutKey as keyof typeof GLOBAL_FIELDS;
    const global = document as GlobalDocument;
    return (
      <>
        {toolbar}
        <section className="pe-panel">
          <div className="pe-panel-header"><div><h2>{GLOBAL_CONFIG[key].label}</h2><p>{GLOBAL_CONFIG[key].description}</p></div></div>
          <FieldsEditor fields={GLOBAL_FIELDS[key]} values={global.data} context={context} onChange={(data) => update({ data })} />
        </section>
        {footer}
      </>
    );
  }

  const config = PAGE_CONFIG[layoutKey as keyof typeof PAGE_CONFIG];
  const spec = selected ? SECTION_SPECS[selected.type] : null;

  return (
    <>
      {toolbar}
      <div className="pe-layout">
        <nav className="pe-outline" aria-label="Các khối trên trang">
          {sections.map((section, index) => {
            const sectionSpec = SECTION_SPECS[section.type];
            const classes = ["pe-outline-item", section.hidden ? "is-hidden" : "", dragIndex === index ? "is-dragging" : "", dropIndex === index && dragIndex !== index ? "is-drop-target" : ""].join(" ");
            return (
              <div
                key={section.id}
                className={classes}
                role="button"
                tabIndex={0}
                aria-current={section.id === selectedId}
                draggable
                onClick={() => { setSelectedId(section.id); setShowLibrary(false); }}
                onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); setSelectedId(section.id); setShowLibrary(false); } }}
                onDragStart={(event) => { setDragIndex(index); event.dataTransfer.effectAllowed = "move"; }}
                onDragOver={(event) => { event.preventDefault(); setDropIndex(index); }}
                onDragEnd={() => { setDragIndex(null); setDropIndex(null); }}
                onDrop={(event) => {
                  event.preventDefault();
                  if (dragIndex !== null) updateSections(moveItem(sections, dragIndex, index));
                  setDragIndex(null);
                  setDropIndex(null);
                }}
              >
                <span className="pe-outline-title">
                  <strong><IconGripVertical size={14} aria-hidden="true" style={{ display: "inline", verticalAlign: "-2px", color: "#9aa5b1" }} /> {index + 1}. {sectionSpec.label}{section.hidden ? " (đang ẩn)" : ""}</strong>
                  <small>{sectionSummary(section)}</small>
                </span>
                <span className="pe-icon-buttons" onClick={(event) => event.stopPropagation()}>
                  <button type="button" className="pe-icon-button" aria-label="Chuyển lên" title="Chuyển lên" disabled={index === 0} onClick={() => updateSections(moveItem(sections, index, index - 1))}><IconArrowUp size={16} /></button>
                  <button type="button" className="pe-icon-button" aria-label="Chuyển xuống" title="Chuyển xuống" disabled={index === sections.length - 1} onClick={() => updateSections(moveItem(sections, index, index + 1))}><IconArrowDown size={16} /></button>
                  {!sectionSpec.locked ? (
                    <button type="button" className="pe-icon-button" aria-label={section.hidden ? "Hiện khối" : "Ẩn khối"} title={section.hidden ? "Hiện khối" : "Ẩn khối"} onClick={() => patchSection(section.id, { hidden: !section.hidden })}>
                      {section.hidden ? <IconEyeOff size={16} /> : <IconEye size={16} />}
                    </button>
                  ) : null}
                </span>
              </div>
            );
          })}
          <button type="button" className="admin-button" onClick={() => setShowLibrary(true)} disabled={sections.length >= MAX_SECTIONS}>
            <IconPlus size={16} aria-hidden="true" /> Thêm khối
          </button>
          <p className="pe-help">Kéo thả hoặc dùng mũi tên để đổi thứ tự. Khối mới được chèn ngay sau khối đang chọn.</p>
        </nav>

        <div>
          {showLibrary ? (
            <section className="pe-panel">
              <div className="pe-panel-header">
                <div><h2>Thêm khối vào trang {config.label}</h2><p>Chọn một loại khối. Nội dung mẫu sẽ được điền sẵn để bạn sửa.</p></div>
                <button type="button" className="admin-button" onClick={() => setShowLibrary(false)}>Đóng</button>
              </div>
              <div className="pe-library">
                {addableSectionTypes(layoutKey as keyof typeof PAGE_CONFIG).map((type) => (
                  <button type="button" key={type} onClick={() => addSection(type)}>
                    <strong>{SECTION_SPECS[type].label}</strong>
                    <small>{SECTION_SPECS[type].description}</small>
                  </button>
                ))}
              </div>
            </section>
          ) : selected && spec ? (
            <section className="pe-panel" key={selected.id}>
              <div className="pe-panel-header">
                <div>
                  <h2>{spec.label}</h2>
                  <p>{spec.locked ? `${spec.description} Khối này là phần chính của trang nên không xoá được.` : spec.description}</p>
                </div>
                {!spec.locked ? (
                  <div className="admin-row-actions">
                    <button type="button" className="admin-button" onClick={() => duplicateSection(selectedIndex)}><IconCopy size={16} aria-hidden="true" /> Nhân bản</button>
                    <button type="button" className="admin-button" onClick={() => patchSection(selected.id, { hidden: !selected.hidden })}>{selected.hidden ? "Hiện khối" : "Ẩn khối"}</button>
                    <button type="button" className="admin-button admin-button-danger" onClick={() => removeSection(selectedIndex)}><IconTrash size={16} aria-hidden="true" /> Xoá</button>
                  </div>
                ) : null}
              </div>

              {spec.variants.length > 1 ? (
                <fieldset className="admin-fieldset">
                  <legend>Kiểu trình bày</legend>
                  <OptionCards name={`${selected.id}-variant`} options={spec.variants} value={selected.variant} onChange={(variant) => patchSection(selected.id, { variant })} />
                </fieldset>
              ) : null}

              {spec.toneable ? (
                <div className="admin-form-grid">
                  <fieldset className="admin-fieldset">
                    <legend>Màu nền</legend>
                    <OptionCards name={`${selected.id}-tone`} options={TONES} value={selected.tone} swatches={TONE_SWATCHES} onChange={(tone) => patchSection(selected.id, { tone: tone as Section["tone"] })} />
                  </fieldset>
                  <fieldset className="admin-fieldset">
                    <legend>Khoảng cách trên dưới</legend>
                    <OptionCards name={`${selected.id}-spacing`} options={SPACINGS} value={selected.spacing} onChange={(spacing) => patchSection(selected.id, { spacing: spacing as Section["spacing"] })} />
                  </fieldset>
                </div>
              ) : null}

              <FieldsEditor fields={spec.fields} values={selected.data} context={context} onChange={(data) => patchSection(selected.id, { data })} />

              <label className="pe-field">
                <span>Mã khối (dùng cho liên kết #…)</span>
                <input
                  value={selected.id}
                  maxLength={40}
                  onChange={(event) => {
                    const id = event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "");
                    if (id && !sections.some((section) => section.id === id && section !== selected)) {
                      patchSection(selected.id, { id });
                      setSelectedId(id);
                    }
                  }}
                />
                <small>Liên kết tới khối này bằng <code>{config.path}#{selected.id}</code>.</small>
              </label>
            </section>
          ) : (
            <section className="pe-panel"><p className="admin-help">Chọn một khối bên trái để chỉnh sửa, hoặc bấm “Thêm khối”.</p></section>
          )}
        </div>
      </div>
      {footer}
    </>
  );
}
