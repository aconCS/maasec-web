"use client";

import { useId, useSyncExternalStore } from "react";

const CLICK_ID_PARAMS = ["gclid", "gbraid", "wbraid"] as const;

/** True when the visitor arrived through an ad click (the URL carries a click ID). */
export function hasClickId(): boolean {
  const params = new URLSearchParams(window.location.search);
  return CLICK_ID_PARAMS.some((key) => Boolean(params.get(key)));
}

/**
 * Value for the `consent` field every form sends to the Worker:
 * "granted" / "denied" when the visitor came from an ad and saw the box,
 * "" when there was no click ID and therefore nothing to consent to.
 */
export function readConsent(data: FormData): "granted" | "denied" | "" {
  if (!hasClickId()) return "";
  return data.get("consent") === "on" ? "granted" : "denied";
}

const COPY = {
  en: "MaaSec may tell Google Ads that my request came from one of its ads (ad click ID only, never my answers), so it can see which ads work.",
  nl: "MaaSec mag aan Google Ads doorgeven dat mijn aanvraag via een van zijn advertenties kwam (alleen het advertentie-klik-ID, nooit mijn antwoorden), zodat het kan zien welke advertenties werken.",
} as const;

/**
 * Optional, unticked consent checkbox (name="consent"). Renders nothing
 * unless the visitor arrived through an ad click. Submitting works the same
 * either way; pair it with readConsent(formData) when building the request.
 */
export function ConsentBox({ lang = "en" }: { lang?: "en" | "nl" }) {
  const id = useId();
  // The URL never changes while a form is on screen, so there is nothing to
  // subscribe to; the server snapshot keeps the static HTML free of the box.
  const show = useSyncExternalStore(
    () => () => {},
    hasClickId,
    () => false,
  );

  if (!show) return null;

  return (
    <label
      htmlFor={`${id}-consent`}
      className="flex cursor-pointer items-start gap-3 font-body text-[14px] leading-snug text-gray-700"
    >
      <input
        id={`${id}-consent`}
        name="consent"
        type="checkbox"
        className="mt-0.5 h-[18px] w-[18px] flex-none accent-blue-600"
      />
      <span>{COPY[lang]}</span>
    </label>
  );
}
