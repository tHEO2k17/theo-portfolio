"use client";

import { useRef, useState, type FormEvent } from "react";
import { flushSync } from "react-dom";
import { enquiryTypes } from "@/lib/content/profile";
import {
  CONTACT_FORM_NAME,
  CONTACT_LIMITS,
  validateContact,
  type ContactErrors,
  type ContactField,
} from "@/lib/contact";
import { ArrowRight } from "@/components/site/icons";

type Status = "idle" | "submitting" | "success" | "error";

const FIELD_ORDER: ContactField[] = ["name", "email", "enquiry", "message"];

export function ContactForm({ fallbackEmail }: { fallbackEmail: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLHeadingElement>(null);
  const alertRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<ContactErrors>({});

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);

    const found = validateContact({
      name: String(data.get("name") ?? ""),
      email: String(data.get("email") ?? ""),
      enquiry: String(data.get("enquiry") ?? ""),
      message: String(data.get("message") ?? ""),
    });
    // Commit aria-invalid and the error text before moving focus, so screen
    // readers announce the error with the field.
    flushSync(() => setErrors(found));

    const firstInvalid = FIELD_ORDER.find((field) => found[field]);
    if (firstInvalid) {
      form.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
      return;
    }

    if (status === "submitting") return;
    setStatus("submitting");
    try {
      const body = new URLSearchParams();
      data.forEach((value, key) => body.append(key, String(value)));
      const response = await fetch("/__forms.html", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body.toString(),
      });
      if (!response.ok) throw new Error(`Status ${response.status}`);
      form.reset();
      setStatus("success");
      requestAnimationFrame(() => successRef.current?.focus());
    } catch {
      flushSync(() => setStatus("error"));
      alertRef.current?.focus();
    }
  }

  if (status === "success") {
    return (
      <div className="frame p-6 md:p-8" role="status">
        <h2 ref={successRef} tabIndex={-1} className="t-h2 outline-none">
          Message sent
        </h2>
        <p className="t-lead mt-4">
          Thanks for getting in touch. I will reply by email.
        </p>
        <button
          type="button"
          className="btn btn-secondary mt-8"
          onClick={() => setStatus("idle")}
        >
          Send another message
        </button>
      </div>
    );
  }

  const describedBy = (field: ContactField, hint?: string) =>
    [errors[field] ? `${field}-error` : null, hint].filter(Boolean).join(" ") ||
    undefined;

  return (
    <form
      ref={formRef}
      name={CONTACT_FORM_NAME}
      method="POST"
      onSubmit={onSubmit}
      noValidate
      className="frame grid gap-6 p-5 md:p-8"
      aria-describedby="form-note"
    >
      <input type="hidden" name="form-name" value={CONTACT_FORM_NAME} />
      <p className="sr-only" aria-hidden="true">
        <label>
          Leave this field empty
          <input name="bot-field" tabIndex={-1} autoComplete="off" />
        </label>
      </p>

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="field">
          <label htmlFor="name">Name</label>
          <input
            id="name"
            name="name"
            className="input"
            autoComplete="name"
            required
            maxLength={CONTACT_LIMITS.name}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={describedBy("name")}
          />
          {errors.name ? (
            <p id="name-error" className="field-error">
              {errors.name}
            </p>
          ) : null}
        </div>

        <div className="field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            className="input"
            autoComplete="email"
            required
            maxLength={CONTACT_LIMITS.email}
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={describedBy("email")}
          />
          {errors.email ? (
            <p id="email-error" className="field-error">
              {errors.email}
            </p>
          ) : null}
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="field">
          <label htmlFor="enquiry">What is it about?</label>
          <select
            id="enquiry"
            name="enquiry"
            className="input"
            required
            defaultValue=""
            aria-invalid={errors.enquiry ? true : undefined}
            aria-describedby={describedBy("enquiry")}
          >
            <option value="" disabled>
              Choose one
            </option>
            {enquiryTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
          {errors.enquiry ? (
            <p id="enquiry-error" className="field-error">
              {errors.enquiry}
            </p>
          ) : null}
        </div>

        <div className="field">
          <label htmlFor="organisation">
            Organisation <span className="font-normal">(optional)</span>
          </label>
          <input
            id="organisation"
            name="organisation"
            className="input"
            autoComplete="organization"
            maxLength={CONTACT_LIMITS.organisation}
          />
        </div>
      </div>

      <div className="field">
        <label htmlFor="message">Message</label>
        <textarea
          id="message"
          name="message"
          className="input"
          required
          maxLength={CONTACT_LIMITS.message}
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={describedBy("message", "message-hint")}
        />
        <p id="message-hint" className="field-hint">
          The role, project or question, and any timeline.
        </p>
        {errors.message ? (
          <p id="message-error" className="field-error">
            {errors.message}
          </p>
        ) : null}
      </div>

      {status === "error" ? (
        <div
          ref={alertRef}
          role="alert"
          tabIndex={-1}
          className="border-3 border-dashed border-ink p-4"
        >
          <p className="font-[750]">Your message did not send.</p>
          <p className="mt-1">
            Nothing was lost: your text is still in the form. Try again, or
            email me directly at{" "}
            <a href={`mailto:${fallbackEmail}`} className="link font-bold">
              {fallbackEmail}
            </a>
            .
          </p>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
        <button
          type="submit"
          className="btn btn-primary"
          aria-disabled={status === "submitting" ? true : undefined}
        >
          {status === "submitting" ? "Sending…" : "Send message"}
          {status === "submitting" ? null : <ArrowRight size={18} />}
        </button>
        <p id="form-note" className="t-small t-muted">
          Your details are used only to reply to you. The form is processed
          by Netlify, which hosts this site.
        </p>
      </div>
    </form>
  );
}
