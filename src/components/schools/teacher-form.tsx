"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { readTracking } from "@/components/pentest/request-form";
import { Button } from "@/components/ui/button";
import { ConsentBox, readConsent } from "@/components/ui/consent-box";
import { Input, Textarea } from "@/components/ui/field";
import { site } from "@/lib/site";

type Status = "idle" | "sending" | "done" | "error";

// Same Worker as every other form, dispatched by "kind": "teacher". The
// Worker emails the teacher the guide and class links and notifies the board.
const APPLY_ENDPOINT = process.env.NEXT_PUBLIC_APPLY_ENDPOINT;

const thanksPath = "/schools/thanks";

const labelClass = "font-body text-[13px] font-medium text-blue-900";

/**
 * "Send me the teacher guide and answer key" form on /schools. On success it
 * does a full page load to the thanks page, which Google Ads counts as a
 * conversion; honeypot hits get an inline message instead.
 */
export function TeacherForm() {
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
          kind: "teacher",
          lead_type: "teacher",
          lang: "en",
          source_page: window.location.pathname,
          name: data.get("name"),
          school: data.get("school"),
          email: data.get("email"),
          country: data.get("country"),
          classSize: data.get("classSize"),
          message: data.get("message"),
          consent: readConsent(data),
          tracking: readTracking(),
        }),
      });
      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as { error?: string } | null;
        setStatus("error");
        setError(body?.error ?? "We couldn't send that. Try again in a moment.");
        return;
      }
      // Full page load: Google Ads counts a visit to the thanks page.
      window.location.assign(thanksPath);
    } catch {
      setStatus("error");
      setError("Network error. Try again?");
    }
  }

  if (status === "done") {
    return (
      <p role="status" className="font-body text-[15px] leading-relaxed text-gray-700">
        Thanks. A volunteer will email you the teacher guide.
      </p>
    );
  }

  if (!APPLY_ENDPOINT) {
    return (
      <p className="font-body text-[15px] leading-relaxed text-gray-700">
        Email{" "}
        <a
          href={`mailto:${site.email}?subject=${encodeURIComponent("CyberDesk teacher guide")}`}
          className="font-semibold text-blue-700 underline underline-offset-4"
        >
          {site.email}
        </a>{" "}
        with your name and school, and we&rsquo;ll send you the teacher guide and answer key.
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${id}-name`} className={labelClass}>
          Your name
        </label>
        <Input id={`${id}-name`} name="name" required autoComplete="name" />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${id}-school`} className={labelClass}>
          School
        </label>
        <Input id={`${id}-school`} name="school" required autoComplete="organization" />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${id}-email`} className={labelClass}>
          Email
        </label>
        <Input
          id={`${id}-email`}
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@school.example"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${id}-country`} className={labelClass}>
            Country <span className="text-gray-600">(optional)</span>
          </label>
          <Input id={`${id}-country`} name="country" autoComplete="country-name" />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${id}-class-size`} className={labelClass}>
            Class size <span className="text-gray-600">(optional)</span>
          </label>
          <Input id={`${id}-class-size`} name="classSize" inputMode="numeric" />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${id}-message`} className={labelClass}>
          Message <span className="text-gray-600">(optional)</span>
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

      <ConsentBox lang="en" />

      <Button type="submit" size="lg" disabled={status === "sending"}>
        {status === "sending" ? "Sending…" : "Send me the teacher guide"}
      </Button>

      {status === "error" && (
        <p role="alert" className="font-body text-[13px] text-[var(--color-danger)]">
          {error}
        </p>
      )}

      <p className="font-body text-[12.5px] leading-relaxed text-gray-600">
        We email you the guide and the class link, and use your details only for that. See our{" "}
        <Link href="/privacy" className="underline underline-offset-2 hover:text-blue-800">
          privacy page
        </Link>
        .
      </p>
    </form>
  );
}
