/**
 * The only network target the tool pages may call: the same Worker as every
 * other form, dispatched by "kind". See docs/tools-api.md.
 */
export const APPLY_ENDPOINT = process.env.NEXT_PUBLIC_APPLY_ENDPOINT;

export type CallResult<T> =
  | { ok: true; data: T }
  | { ok: false; status: number; error: string };

const MESSAGES = {
  en: {
    rate: "Too many requests from your connection. Please wait a minute and try again.",
    generic: "That did not work. Please try again in a moment.",
    network: "Network error. Check your connection and try again.",
  },
  nl: {
    rate: "Te veel verzoeken vanaf jouw verbinding. Wacht even een minuut en probeer het opnieuw.",
    generic: "Dat is niet gelukt. Probeer het zo nog eens.",
    network: "Netwerkfout. Controleer je verbinding en probeer het opnieuw.",
  },
} as const;

/** POST one JSON request to the Worker. Never throws. */
export async function callWorker<T>(
  body: Record<string, unknown>,
  lang: "en" | "nl",
): Promise<CallResult<T>> {
  const t = MESSAGES[lang];
  if (!APPLY_ENDPOINT) return { ok: false, status: 0, error: t.generic };
  try {
    const response = await fetch(APPLY_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(body),
    });
    const json = (await response.json().catch(() => null)) as
      | (T & { error?: string })
      | null;
    if (!response.ok || !json) {
      if (response.status === 429) return { ok: false, status: 429, error: t.rate };
      return {
        ok: false,
        status: response.status,
        error: (json as { error?: string } | null)?.error ?? t.generic,
      };
    }
    return { ok: true, data: json };
  } catch {
    return { ok: false, status: 0, error: t.network };
  }
}
