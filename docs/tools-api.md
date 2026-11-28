# Tools and new forms: Worker contract (batch 4)

One Worker, one URL (`NEXT_PUBLIC_APPLY_ENDPOINT`), POST JSON, dispatched by `"kind"`, exactly like the
existing forms. Every response is JSON. Errors: `{ "error": "<message a visitor can read>" }` with 4xx/5xx.
The honeypot field `company` and the origin allow-list apply to every kind.

Shared request fields on every **lead** kind (marked L): `lang` ("en" | "nl" | "ww"), `source_page`
(`window.location.pathname`), `tracking` (`readTracking()`), `consent` (`readConsent(formData)`:
"granted" | "denied" | ""), `company` (honeypot). The Worker copies `consent` to the Sheet for every lead,
including the existing pentest / checklist / hiring kinds.

## `linkcheck` (no lead)
Request: `{ kind: "linkcheck", url: string }` — a link or a bare website name ("example.com").
Response 200:
```json
{
  "ok": true,
  "input": "https://paypa1-login.example.top/verify",
  "host": "paypa1-login.example.top",
  "domain": "example.top",
  "verdict": "warning",            // "warning" | "caution" | "none"  (none = "No known problems found")
  "age": { "registered": "2026-11-19", "days": 9, "registrar": "Example Registrar" } | null,
  "signals": [
    { "id": "new-domain", "level": "high", "title": "Registered 9 days ago", "detail": "Plain-language sentence." }
  ]
}
```
`level`: "high" | "medium" | "info". Signal ids: `new-domain`, `young-domain`, `no-https`, `punycode`,
`shortener`, `ip-host`, `at-trick`, `long-subdomain`, `brand-in-subdomain`, `odd-tld`, `age-unknown`,
`established-domain` (info). The Worker never fetches the checked page; it only parses the URL and does an
RDAP lookup for the registered domain. 400 for input that is not a URL or host name.

## `sitecheck` (no lead)
Request: `{ kind: "sitecheck", url: string, mode?: "full" | "email" }` (`email` = SPF/DMARC only).
Response 200:
```json
{
  "ok": true,
  "host": "example.org",
  "grade": "C",                    // "A" | "B" | "C" | "D" | "F"
  "score": 62,                     // 0-100
  "checked_at": "2026-11-28T12:00:00.000Z",
  "findings": [
    { "id": "hsts", "area": "headers", "status": "fail", "title": "Short title",
      "detail": "What it means in plain language.", "fix": "One or two sentences on how to fix it." }
  ]
}
```
`status`: "pass" | "warn" | "fail" | "info". `area`: "https" | "headers" | "cookies" | "exposure" | "email".
Finding ids: `https`, `https-redirect`, `cert-days` (only if obtainable), `hsts`, `csp`, `x-frame-options`,
`x-content-type-options`, `referrer-policy`, `cookie-flags`, `mixed-content`, `server-version`,
`generator-version`, `spf`, `dmarc`. The page shows the grade and the three worst findings; the full list
goes into the emailed report. 400 for bad input; 422 `{ "error": ... }` when the site could not be reached.
Passive only: at most one page fetch chain (homepage, following up to 3 redirects) plus DNS-over-HTTPS.

## `sitecheck-report` (L, lead_type `sitecheck`)
Request: L fields + `{ kind: "sitecheck-report", url: string, email: string, organisation?: string }`.
The Worker re-runs (or reads the cached) check, emails the full report to `email`, sends the board a notice,
and adds a Sheet row (`website` = host, `message` = "Grade C (62)"). Response `{ "ok": true }`.

## `teacher` (L, lead_type `teacher`)
Request: L fields + `{ kind: "teacher", name, school, email, country, classSize?: string, message?: string }`
(name, school, email required). Emails the teacher a confirmation with the classroom link
(`https://maasec.com/schools/cyberdesk/`) and notifies the board, who send the teacher guide by hand (it
contains the answers and is deliberately not published), adds a Sheet row
(`organisation` = school, `location` = country, `message` = class size + message).

## `workshop` (L, lead_type `workshop`)
Request: L fields + `{ kind: "workshop", name, email, organisation, orgType?: string, groupSize?: string,
format?: "in-person" | "online", location?: string, message?: string }` (name, email, organisation
required). Emails the board, adds a Sheet row.

## `scam-report` (L, lead_type `scam_report`, no email required)
Request: L fields + `{ kind: "scam-report", subject: string, comment?: string }` — `subject` is the checked
URL (from the checker) or the scam page slug (from "I got this too"). Sheet row only (`website` = subject,
`message` = comment). Response `{ "ok": true }`.

## `pwned-range` (no lead)
Request: `{ kind: "pwned-range", prefix: string }` — exactly 5 hex characters (first 5 of the SHA-1 of the
password, computed in the browser). Response `{ "ok": true, "range": "<text body from the Pwned Passwords
range API>" }`. The browser matches the remaining 35 characters locally. The password never leaves the
browser; only the 5-character prefix reaches the Worker.

## Frontend conventions
- `ConsentBox` + `readConsent` from `@/components/ui/consent-box`; `readTracking` from
  `@/components/pentest/request-form`; `Input` / `Textarea` from `@/components/ui/field`; `Button` from
  `@/components/ui/button`; `ChecklistBox` from `@/components/ww/checklist-box`.
- Lead forms redirect with a full page load to a `noindex, nofollow` thanks page only after the Worker
  answered 200 (same pattern as `src/components/ww/checklist-form.tsx`).
- No third-party scripts, fonts, CDNs or network calls from the browser. Everything external goes through
  the Worker.
