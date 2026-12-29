"use client";

import { type FormEvent, useState } from "react";

type Field = "name" | "phone" | "need";
type Errors = Partial<Record<Field, string>>;
type FormState = "idle" | "submitting" | "success" | "error";

// Same rule as src/app/api/contact/route.ts, so the visitor hears about a bad
// number next to the field instead of after a round trip.
const PHONE_PATTERN = /^[0-9+().\s-]{7,40}$/;

function validate(values: Record<Field, string>): Errors {
  const errors: Errors = {};
  if (!values.name) errors.name = "Nhập họ tên để kỹ thuật viên tiện xưng hô.";
  if (!values.phone) errors.phone = "Nhập số điện thoại để chúng tôi gọi lại.";
  else if (!PHONE_PATTERN.test(values.phone)) errors.phone = "Số điện thoại chưa đúng. Ví dụ: 0912 345 678.";
  if (!values.need) errors.need = "Mô tả ngắn nhu cầu của bạn.";
  return errors;
}

export function ContactForm({ prefill = "", hotline }: { prefill?: string; hotline: string }) {
  const [state, setState] = useState<FormState>("idle");
  const [errors, setErrors] = useState<Errors>({});
  const [failure, setFailure] = useState("");
  const submitting = state === "submitting";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const element = event.currentTarget;
    const form = new FormData(element);
    const values = Object.fromEntries((["name", "phone", "need"] as const).map((key) => [key, String(form.get(key) ?? "").trim()])) as Record<Field, string>;
    const found = validate(values);
    setErrors(found);
    const firstInvalid = (Object.keys(found) as Field[])[0];
    if (firstInvalid) {
      setState("idle");
      element.querySelector<HTMLElement>(`#contact-${firstInvalid}`)?.focus();
      return;
    }

    setState("submitting");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values)
      });
      if (response.ok) {
        element.reset();
        setState("success");
        return;
      }
      const data = await response.json().catch(() => ({}));
      setFailure(typeof data.error === "string" ? data.error : "Chưa gửi được yêu cầu.");
    } catch {
      setFailure("Mất kết nối mạng nên chưa gửi được yêu cầu.");
    }
    setState("error");
  }

  function clearError(field: Field) {
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
  }

  const describe = (field: Field, help?: string) => [errors[field] ? `contact-${field}-error` : "", help ?? ""].filter(Boolean).join(" ") || undefined;
  const error = (field: Field) => errors[field] ? <p className="form-message form-error" id={`contact-${field}-error`}>{errors[field]}</p> : null;

  return (
    <form className="contact-form" noValidate onSubmit={handleSubmit} aria-busy={submitting}>
      <div className="form-row">
        <label htmlFor="contact-name">Họ và tên</label>
        <input id="contact-name" name="name" autoComplete="name" maxLength={120} readOnly={submitting} aria-invalid={Boolean(errors.name)} aria-describedby={describe("name")} onChange={() => clearError("name")} />
        {error("name")}
      </div>
      <div className="form-row">
        <label htmlFor="contact-phone">Số điện thoại</label>
        <input id="contact-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" maxLength={40} readOnly={submitting} aria-invalid={Boolean(errors.phone)} aria-describedby={describe("phone")} onChange={() => clearError("phone")} />
        {error("phone")}
      </div>
      <div className="form-row">
        <label htmlFor="contact-need">Nhu cầu của bạn</label>
        <textarea id="contact-need" name="need" rows={5} maxLength={4000} defaultValue={prefill} readOnly={submitting} aria-invalid={Boolean(errors.need)} aria-describedby={describe("need", "contact-need-help")} onChange={() => clearError("need")} />
        <p id="contact-need-help" className="form-help">Ví dụ: loại mái, quy mô công trình hoặc thiết bị cần tìm hiểu.</p>
        {error("need")}
      </div>
      {state === "error" ? <p className="form-message form-error" role="alert">{failure} Thử lại hoặc gọi {hotline}.</p> : null}
      {state === "success" ? <p className="form-message form-ready" role="status">Đã nhận yêu cầu của bạn. Kỹ thuật viên sẽ gọi lại theo số bạn để lại. Cần gấp, hãy gọi {hotline}.</p> : null}
      <button className="button-primary" type="submit" disabled={submitting}>
        {submitting ? "Đang gửi..." : "Gửi yêu cầu"}
      </button>
    </form>
  );
}
