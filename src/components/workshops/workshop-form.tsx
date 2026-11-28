"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { readTracking } from "@/components/pentest/request-form";
import {
  orgTypes,
  workshopCopy,
  workshopPaths,
  type WorkshopLang,
} from "@/components/workshops/copy";
import { Button } from "@/components/ui/button";
import { ConsentBox, readConsent } from "@/components/ui/consent-box";
import { Input, Textarea } from "@/components/ui/field";
import { site } from "@/lib/site";

type Status = "idle" | "sending" | "done" | "error";

// Same Worker as every other form, dispatched by "kind": "workshop". The
// Worker emails the board and adds a row to the leads Sheet.
const APPLY_ENDPOINT = process.env.NEXT_PUBLIC_APPLY_ENDPOINT;

const selectClass =
  "h-12 w-full rounded-sm border border-gray-300 bg-white px-4 font-body text-[15px] text-blue-900 transition-[border-color,box-shadow] duration-[180ms] focus:border-blue-600 focus:outline-none focus:ring-3 focus:ring-blue-600/35";

const labelClass = "font-body text-[13px] font-medium text-blue-900";

/**
 * Request form for /workshops and /workshops/nl. On success it does a full
 * page load to the matching thanks page, which Google Ads counts as a
 * conversion; honeypot hits get an inline message instead.
 */
export function WorkshopForm({ lang }: { lang: WorkshopLang }) {
  const t = workshopCopy[lang].form;
  const id = useId();
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!APPLY_ENDPOINT) return;

    const form = event.currentTarget;
    const data = new FormData(form);

    if (data.get("company")) {
      setStatus("done");
      form.reset();
      return;
    }

    setStatus("sending");
    setError("");

    try {
      const response = await fetch(APPLY_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          kind: "workshop",
          lead_type: "workshop",
          lang,
          source_page: window.location.pathname,
          name: data.get("name"),
          email: data.get("email"),
          organisation: data.get("organisation"),
          orgType: data.get("orgType"),
          groupSize: data.get("groupSize"),
          format: data.get("format"),
          location: data.get("location"),
          message: data.get("message"),
          consent: readConsent(data),
          tracking: readTracking(),
        }),
      });
      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as { error?: string } | null;
        setStatus("error");
        setError(body?.error ?? t.sendError);
        return;
      }
      // Full page load: Google Ads counts a visit to the thanks page.
      window.location.assign(workshopPaths.thanks[lang]);
    } catch {
      setStatus("error");
      setError(t.networkError);
    }
  }

  if (status === "done") {
    return (
      <div className="flex flex-col gap-2" role="status">
        <span className="font-display text-[22px] leading-tight font-bold text-blue-900">
          {t.doneTitle}
        </span>
        <span className="font-body text-[15px] leading-relaxed text-gray-700">{t.doneBody}</span>
      </div>
    );
  }

  if (!APPLY_ENDPOINT) {
    return (
      <p className="font-body text-[15px] leading-relaxed text-gray-700">
        {t.mailtoBefore}{" "}
        <a
          href={`mailto:${site.email}?subject=${encodeURIComponent(t.mailtoSubject)}`}
          className="font-semibold text-blue-700 underline underline-offset-4"
        >
          {site.email}
        </a>{" "}
        {t.mailtoAfter}
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${id}-name`} className={labelClass}>
            {t.name}
          </label>
          <Input id={`${id}-name`} name="name" required autoComplete="name" />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${id}-email`} className={labelClass}>
            {t.email}
          </label>
          <Input id={`${id}-email`} name="email" type="email" required autoComplete="email" />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${id}-organisation`} className={labelClass}>
          {t.organisation}
        </label>
        <Input
          id={`${id}-organisation`}
          name="organisation"
          required
          autoComplete="organization"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${id}-org-type`} className={labelClass}>
            {t.orgType} <span className="text-gray-600">{t.optional}</span>
          </label>
          <select id={`${id}-org-type`} name="orgType" defaultValue="" className={selectClass}>
            <option value="">{t.choose}</option>
            {orgTypes.map((type) => (
              <option key={type.id} value={type.value}>
                {t.orgTypes[type.id]}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${id}-group-size`} className={labelClass}>
            {t.groupSize} <span className="text-gray-600">{t.optional}</span>
          </label>
          <Input id={`${id}-group-size`} name="groupSize" inputMode="numeric" />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${id}-format`} className={labelClass}>
            {t.format} <span className="text-gray-600">{t.optional}</span>
          </label>
          <select id={`${id}-format`} name="format" defaultValue="" className={selectClass}>
            <option value="">{t.formatNone}</option>
            <option value="in-person">{t.formatInPerson}</option>
            <option value="online">{t.formatOnline}</option>
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${id}-location`} className={labelClass}>
            {t.location} <span className="text-gray-600">{t.optional}</span>
          </label>
          <Input id={`${id}-location`} name="location" autoComplete="address-level2" />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${id}-message`} className={labelClass}>
          {t.message} <span className="text-gray-600">{t.optional}</span>
        </label>
        <Textarea id={`${id}-message`} name="message" rows={3} />
      </div>

      <input
        type="text"
        name="company"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />

      <ConsentBox lang={lang} />

      <Button type="submit" size="lg" disabled={status === "sending"}>
        {status === "sending" ? t.sending : t.submit}
      </Button>

      {status === "error" && (
        <p role="alert" className="font-body text-[13px] text-[var(--color-danger)]">
          {error}
        </p>
      )}

      <p className="font-body text-[12.5px] leading-relaxed text-gray-600">
        {t.privacyNote}{" "}
        <Link href="/privacy" className="underline underline-offset-2 hover:text-blue-800">
          {t.privacyLink}
        </Link>
        .
      </p>
    </form>
  );
}
