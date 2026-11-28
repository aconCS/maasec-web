"use client";

import { useId, useState } from "react";
import { readTracking } from "@/components/pentest/request-form";
import { Button } from "@/components/ui/button";
import { ConsentBox, readConsent } from "@/components/ui/consent-box";
import { Textarea } from "@/components/ui/field";

type Status = "idle" | "sending" | "done" | "error";

// Same Worker as every other form, dispatched by "kind": "scam-report".
// When the endpoint is not configured the whole box is hidden.
const APPLY_ENDPOINT = process.env.NEXT_PUBLIC_APPLY_ENDPOINT;

const COPY = {
  en: {
    title: "Did you get this message too?",
    intro:
      "One click tells us this scam is going around. It is anonymous: we do not ask for your name or email.",
    button: "I got this too",
    sending: "Sending…",
    commentLabel: "Anything to add? (optional)",
    commentHelp: "Please leave out names, numbers, passwords and card details.",
    done: "Thanks. Your report helps us see which scams are going around.",
    sendError: "We couldn't send that. Try again in a moment.",
    networkError: "Network error. Try again?",
  },
  nl: {
    title: "Heb jij dit bericht ook gekregen?",
    intro:
      "Met één klik laat je ons weten dat deze oplichting rondgaat. Het is anoniem: we vragen niet om je naam of e-mailadres.",
    button: "Ik kreeg dit ook",
    sending: "Bezig met versturen…",
    commentLabel: "Wil je iets toevoegen? (niet verplicht)",
    commentHelp: "Laat namen, nummers, wachtwoorden en bankgegevens weg.",
    done: "Bedankt. Je melding helpt ons te zien welke oplichting rondgaat.",
    sendError: "Versturen is niet gelukt. Probeer het zo nog eens.",
    networkError: "Netwerkfout. Probeer het nog eens?",
  },
} as const;

/**
 * "I got this too": one click, optional short comment, no email needed.
 * `subject` is the page slug, e.g. "scams/unpaid-toll-text".
 */
export function GotThisToo({ subject, lang }: { subject: string; lang: "en" | "nl" }) {
  const id = useId();
  const t = COPY[lang];
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  if (!APPLY_ENDPOINT) return null;

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!APPLY_ENDPOINT) return;

    const data = new FormData(event.currentTarget);

    // Honeypot: bots get the inline thank-you and nothing is sent.
    if (data.get("company")) {
      setStatus("done");
      return;
    }

    setStatus("sending");
    setError("");

    try {
      const response = await fetch(APPLY_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          kind: "scam-report",
          lead_type: "scam_report",
          lang,
          source_page: window.location.pathname,
          tracking: readTracking(),
          consent: readConsent(data),
          company: "",
          subject,
          comment: String(data.get("comment") ?? "").slice(0, 500),
        }),
      });
      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as { error?: string } | null;
        setStatus("error");
        setError(body?.error ?? t.sendError);
        return;
      }
      setStatus("done");
    } catch {
      setStatus("error");
      setError(t.networkError);
    }
  }

  return (
    <aside
      aria-label={t.title}
      className="flex flex-col gap-4 rounded-card border border-gray-300 bg-white p-6 md:p-8"
    >
      <h2 className="font-display text-[22px] leading-tight font-bold text-blue-900 text-balance">
        {t.title}
      </h2>
      {status === "done" ? (
        <p role="status" className="font-body text-[16px] leading-relaxed text-gray-700">
          {t.done}
        </p>
      ) : (
        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <p className="font-body text-[15px] leading-relaxed text-gray-700">{t.intro}</p>
          <div className="flex flex-col gap-1.5">
            <label htmlFor={`${id}-comment`} className="font-body text-[13px] font-medium text-blue-900">
              {t.commentLabel}
            </label>
            <Textarea
              id={`${id}-comment`}
              name="comment"
              rows={2}
              maxLength={500}
              aria-describedby={`${id}-help`}
            />
            <span id={`${id}-help`} className="font-body text-[12.5px] text-gray-600">
              {t.commentHelp}
            </span>
          </div>
          <ConsentBox lang={lang} />
          <input
            type="text"
            name="company"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="hidden"
          />
          <div>
            <Button type="submit" size="lg" disabled={status === "sending"}>
              {status === "sending" ? t.sending : t.button}
            </Button>
          </div>
          {status === "error" && (
            <p role="alert" className="font-body text-[13px] text-[var(--color-danger)]">
              {error}
            </p>
          )}
        </form>
      )}
    </aside>
  );
}
