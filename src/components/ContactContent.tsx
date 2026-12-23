"use client";

import { sendContactMessage } from "@/app/[lang]/contact/actions";
import { useI18n } from "@/i18n/provider";
import { contactSubjects } from "@/i18n/types";
import { owner } from "@/site";
import { useEffect, useRef, useState, type FormEvent } from "react";
import Languages from "./Languages";
import { Arrow, Roll } from "./motion/Text";

const MAX_MESSAGE = 1000;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type Field = "name" | "email" | "message";
type Status = "idle" | "sending" | "sent";

function CopyEmail() {
  const copy = useI18n().t.ui.contact;
  const [state, setState] = useState<"copy" | "copied" | "copyFailed">("copy");
  useEffect(() => {
    if (state === "copy") return;
    const timer = window.setTimeout(() => setState("copy"), 1800);
    return () => window.clearTimeout(timer);
  }, [state]);

  return (
    <button
      type="button"
      className="btn small black"
      aria-live="polite"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(owner.email);
          setState("copied");
        } catch {
          setState("copyFailed");
        }
      }}
    >
      <Roll>{copy[state]}</Roll>
    </button>
  );
}

function ContactForm() {
  const { t, lang } = useI18n();
  const copy = t.ui.contact;
  const formRef = useRef<HTMLFormElement>(null);
  const sentRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [invalid, setInvalid] = useState<Field | null>(null);
  const [failed, setFailed] = useState(false);
  const [sender, setSender] = useState("");

  useEffect(() => {
    if (status === "sent") sentRef.current?.focus({ preventScroll: true });
  }, [status]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status !== "idle") return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const value = (name: string) => String(data.get(name) ?? "").trim();
    const message = {
      name: value("name"),
      email: value("email"),
      subject: value("subject"),
      message: value("message"),
      company: value("company"),
      lang,
    };

    const wrong: Field | null = !message.name
      ? "name"
      : !EMAIL_PATTERN.test(message.email)
        ? "email"
        : !message.message
          ? "message"
          : null;
    setFailed(false);
    setInvalid(wrong);
    if (wrong) {
      form.querySelector<HTMLElement>(`[name="${wrong}"]`)?.focus();
      return;
    }

    setStatus("sending");
    const result = await sendContactMessage(message).catch(
      () => ({ ok: false }) as const,
    );
    if (!result.ok) {
      setStatus("idle");
      setFailed(true);
      return;
    }
    setSender(message.name);
    setStatus("sent");
  };

  if (status === "sent") {
    return (
      <div ref={sentRef} className="sent enter-fade" tabIndex={-1}>
        <h2 className="h2">{copy.thanks.replace("{name}", sender)}</h2>
        <p>{copy.thanksNote}</p>
        <button
          type="button"
          className="btn blue"
          onClick={() => setStatus("idle")}
        >
          <Roll>{copy.again}</Roll>
        </button>
      </div>
    );
  }

  const field = (name: Field) => ({
    name,
    className: "field",
    "aria-invalid": invalid === name,
    "aria-describedby": invalid === name ? "contact-error" : undefined,
    // An error goes away as soon as the field is touched again.
    onChange: () => {
      if (invalid === name) setInvalid(null);
    },
  });

  return (
    <form ref={formRef} className="form" noValidate onSubmit={submit}>
      <label>
        <span>{copy.name}</span>
        <input
          {...field("name")}
          type="text"
          autoComplete="name"
          maxLength={120}
          placeholder={copy.namePlaceholder}
        />
      </label>
      <label>
        <span>{copy.email}</span>
        <input
          {...field("email")}
          type="email"
          autoComplete="email"
          maxLength={254}
          placeholder={copy.emailPlaceholder}
        />
      </label>
      <fieldset>
        <legend>{copy.subject}</legend>
        {contactSubjects.map((subject, i) => (
          <label key={subject} className="chip">
            <input
              type="radio"
              name="subject"
              value={subject}
              defaultChecked={i === 0}
            />
            <span>{t.contactSubjects[subject]}</span>
          </label>
        ))}
      </fieldset>
      <label className="wide-field">
        <span>{copy.message}</span>
        <textarea
          {...field("message")}
          rows={4}
          maxLength={MAX_MESSAGE}
          placeholder={copy.messagePlaceholder}
        />
      </label>
      {/* Hidden from people: only bots fill it in. */}
      <div className="trap" aria-hidden="true">
        <input name="company" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="form-send">
        <button
          className="btn blue"
          type="submit"
          disabled={status === "sending"}
        >
          <Roll>{status === "sending" ? copy.sending : copy.send}</Roll>
        </button>
        <p id="contact-error" className="form-error" role="alert">
          {invalid ? copy.errors[invalid] : failed ? copy.errors.send : ""}
        </p>
      </div>
    </form>
  );
}

export default function ContactContent() {
  const { t } = useI18n();
  const copy = t.ui.contact;

  return (
    <>
      <main data-tone="a" className="contact">
        <div className="panel contact-card enter-fade">
          <i aria-hidden="true" />
          <h1>
            {copy.title.map((line, i) => (
              <span
                key={line}
                className="enter-line"
                style={{ "--i": i + 3 } as React.CSSProperties}
              >
                <span>{line} </span>
              </span>
            ))}
          </h1>
          <div>
            <p className="copy">{copy.reply}</p>
            <div className="contact-mail">
              <p className="mono">{copy.mail}</p>
              <a className="link" href={`mailto:${owner.email}`}>
                {owner.email}
              </a>
              <CopyEmail />
            </div>
            <div className="contact-mail">
              <p className="mono" aria-hidden="true">
                LinkedIn
              </p>
              <a
                href="https://linkedin.com/in/luisa-cerin"
                aria-label="LinkedIn, luisa-cerin"
              >
                <span className="link">luisa-cerin</span> <Arrow />
              </a>
            </div>
          </div>
        </div>
        <div className="contact-form enter-fade">
          <ContactForm />
        </div>
      </main>
      <footer className="contact-foot">
        <p>{t.ui.menu.place}</p>
        <p>{t.ui.menu.statusValue}</p>
        <p>
          <a className="link" href="https://linkedin.com/in/luisa-cerin">
            LinkedIn
          </a>
          <a className="link" href="https://github.com/browny26">
            GitHub
          </a>
        </p>
        <Languages />
        <p>©2026 {owner.name}</p>
      </footer>
    </>
  );
}
