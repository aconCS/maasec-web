"use client";

import { Eye, EyeOff } from "lucide-react";
import { useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { APPLY_ENDPOINT, callWorker } from "@/components/tools/worker";

type Estimate = {
  score: 0 | 1 | 2 | 3 | 4;
  warning: string | null;
  suggestions: string[];
  offline: string;
  online: string;
};

type Checker = { check: (password: string) => unknown };

type Breach =
  | { state: "idle" }
  | { state: "loading" }
  | { state: "found"; count: number }
  | { state: "clean" }
  | { state: "error"; message: string };

const LABELS = ["Very weak", "Weak", "Fair", "Strong", "Very strong"] as const;
const BAR = [
  "bg-[var(--color-danger)]",
  "bg-[var(--color-danger)]",
  "bg-yellow-500",
  "bg-green-500",
  "bg-green-500",
] as const;

// The password is never sent anywhere, so cap the work done per keystroke.
const MAX_LENGTH = 128;

// Loaded once, on first use. The dictionaries are the bulk of the code, so
// they stay out of the initial page and are fetched from this site only when
// the visitor first touches the field.
let checkerPromise: Promise<Checker> | null = null;
function loadChecker(): Promise<Checker> {
  checkerPromise ??= (async () => {
    const [core, common, en] = await Promise.all([
      import("@zxcvbn-ts/core"),
      import("@zxcvbn-ts/language-common"),
      import("@zxcvbn-ts/language-en"),
    ]);
    return new core.ZxcvbnFactory({
      translations: en.translations,
      graphs: common.adjacencyGraphs,
      dictionary: { ...common.dictionary, ...en.dictionary },
    });
  })();
  return checkerPromise;
}

async function sha1Hex(text: string): Promise<string> {
  const bytes = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest("SHA-1", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();
}

const labelClass = "font-body text-[13px] font-medium text-blue-900";

/**
 * Password strength tool. Typing makes no network request: the estimate runs
 * in the browser. The separate breach check sends only the first 5 hex
 * characters of the password's SHA-1 hash and matches the rest locally.
 */
export function PasswordCheck() {
  const id = useId();
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [estimate, setEstimate] = useState<Estimate | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [breach, setBreach] = useState<Breach>({ state: "idle" });
  const checkerRef = useRef<Checker | null>(null);
  // The checker loads asynchronously; by the time it arrives the visitor may
  // have typed or pasted more, so it must estimate the latest value.
  const latestRef = useRef("");

  function estimateFor(value: string, checker: Checker) {
    if (!value) {
      setEstimate(null);
      return;
    }
    const r = checker.check(value.slice(0, MAX_LENGTH)) as {
      score: Estimate["score"];
      feedback: { warning: string | null; suggestions: string[] };
      crackTimes: {
        offlineFastHashingXPerSecond: { display: string | number };
        onlineThrottlingXPerHour: { display: string | number };
      };
    };
    setEstimate({
      score: r.score,
      warning: r.feedback.warning || null,
      suggestions: r.feedback.suggestions,
      offline: String(r.crackTimes.offlineFastHashingXPerSecond.display),
      online: String(r.crackTimes.onlineThrottlingXPerHour.display),
    });
  }

  function prepare() {
    if (checkerRef.current) return;
    loadChecker()
      .then((checker) => {
        checkerRef.current = checker;
        estimateFor(latestRef.current, checker);
      })
      .catch(() => setLoadError(true));
  }

  function onChange(value: string) {
    latestRef.current = value;
    setPassword(value);
    setBreach({ state: "idle" });
    if (checkerRef.current) estimateFor(value, checkerRef.current);
    else prepare();
  }

  async function checkBreach() {
    if (!password) return;
    if (!globalThis.crypto?.subtle) {
      setBreach({
        state: "error",
        message: "Your browser cannot compute the hash needed for this check.",
      });
      return;
    }
    setBreach({ state: "loading" });
    const hash = await sha1Hex(password);
    const prefix = hash.slice(0, 5);
    const suffix = hash.slice(5);
    const result = await callWorker<{ range: string }>({ kind: "pwned-range", prefix }, "en");
    if (!result.ok) {
      setBreach({ state: "error", message: result.error });
      return;
    }
    let count = 0;
    for (const line of String(result.data.range ?? "").split(/\r?\n/)) {
      const [candidate, n] = line.trim().split(":");
      if (candidate?.toUpperCase() === suffix) {
        count = Number.parseInt(n ?? "0", 10) || 0;
        break;
      }
    }
    setBreach(count > 0 ? { state: "found", count } : { state: "clean" });
  }

  return (
    <section
      aria-label="Password strength checker"
      className="flex flex-col gap-5 rounded-card border border-gray-300 bg-white p-6 shadow-[0_12px_30px_rgba(13,36,56,.08)] md:p-8"
    >
      <h2 className="font-display text-[24px] leading-tight font-bold tracking-[-0.02em] text-blue-900">
        How strong is my password?
      </h2>
      <p className="rounded-card border-l-4 border-blue-600 bg-blue-50 px-5 py-4 font-body text-[15px] leading-[1.6] text-gray-800">
        Your password never leaves your browser. The strength estimate is worked
        out on your device and nothing is sent while you type.
      </p>

      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${id}-pw`} className={labelClass}>
          Type a password to test
        </label>
        <div className="flex gap-2">
          <Input
            id={`${id}-pw`}
            type={visible ? "text" : "password"}
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            data-1p-ignore
            data-lpignore="true"
            value={password}
            maxLength={256}
            onFocus={prepare}
            onChange={(e) => onChange(e.target.value)}
            aria-describedby={`${id}-result`}
          />
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-pressed={visible}
            aria-label={visible ? "Hide password" : "Show password"}
            className="flex h-12 w-12 flex-none items-center justify-center rounded-sm border border-gray-300 text-blue-900 hover:bg-blue-50 focus:outline-none focus:ring-3 focus:ring-blue-600/35"
          >
            {visible ? <EyeOff size={20} aria-hidden /> : <Eye size={20} aria-hidden />}
          </button>
        </div>
      </div>

      <div id={`${id}-result`} aria-live="polite" className="flex flex-col gap-4">
        {loadError && (
          <p role="alert" className="font-body text-[15px] text-[var(--color-danger)]">
            The strength checker could not load. Reload the page and try again.
          </p>
        )}
        {estimate && (
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="font-display text-[28px] leading-none font-extrabold text-blue-900">
                  {LABELS[estimate.score]}
                </span>
                <span className="font-body text-[14px] text-gray-600">
                  {estimate.score + 1} of 5
                </span>
              </div>
              <div aria-hidden className="flex gap-1.5">
                {LABELS.map((label, i) => (
                  <span
                    key={label}
                    className={`h-2 flex-1 rounded-full ${
                      i <= estimate.score ? BAR[estimate.score] : "bg-gray-300"
                    }`}
                  />
                ))}
              </div>
            </div>

            <dl className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-card bg-blue-50 p-4">
                <dt className="font-body text-[13px] text-gray-700">
                  If a leaked list of stored passwords is attacked offline with fast hashing, a
                  guess could take about
                </dt>
                <dd className="mt-1 font-display text-[20px] font-bold text-blue-900">
                  {estimate.offline}
                </dd>
              </div>
              <div className="rounded-card bg-blue-50 p-4">
                <dt className="font-body text-[13px] text-gray-700">
                  If someone guesses through a login form that limits tries, it could take about
                </dt>
                <dd className="mt-1 font-display text-[20px] font-bold text-blue-900">
                  {estimate.online}
                </dd>
              </div>
            </dl>
            <p className="font-body text-[13px] leading-relaxed text-gray-600">
              These are rough estimates, not promises. Real attackers vary.
            </p>

            {(estimate.warning || estimate.suggestions.length > 0) && (
              <div className="flex flex-col gap-2">
                <h3 className="font-display text-[17px] font-bold text-blue-900">
                  What the checker noticed
                </h3>
                <ul className="flex flex-col gap-2 pl-1">
                  {estimate.warning && (
                    <li className="font-body text-[16px] leading-[1.6] text-gray-800">
                      {estimate.warning}
                    </li>
                  )}
                  {estimate.suggestions.map((s) => (
                    <li key={s} className="font-body text-[16px] leading-[1.6] text-gray-800">
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="flex flex-col gap-3 border-t border-gray-300 pt-5">
        <h3 className="font-display text-[19px] font-bold text-blue-900">
          Has it appeared in a data breach?
        </h3>
        <p className="font-body text-[14px] leading-relaxed text-gray-700">
          This sends only the first 5 characters of a scrambled (hashed) version of your
          password. The matching and the answer are worked out in your browser, so the
          password itself and the full hash never leave your device.
        </p>
        <div>
          <Button
            type="button"
            variant="ghost"
            size="lg"
            className="h-auto! min-h-12 max-w-full py-2.5 text-center whitespace-normal!"
            disabled={!password || breach.state === "loading" || !APPLY_ENDPOINT}
            onClick={checkBreach}
          >
            {breach.state === "loading"
              ? "Checking…"
              : "Check if this password appeared in a known breach"}
          </Button>
        </div>
        {!APPLY_ENDPOINT && (
          <p className="font-body text-[14px] text-gray-700">
            The breach check is not available right now. The strength estimate above still works.
          </p>
        )}
        <div aria-live="polite">
          {breach.state === "found" && (
            <p
              role="status"
              className="rounded-card border border-[var(--color-danger)]/40 bg-white p-4 font-body text-[16px] leading-relaxed text-gray-800"
            >
              <strong className="font-semibold text-[var(--color-danger)]">
                Seen {breach.count.toLocaleString("en")}{" "}
                {breach.count === 1 ? "time" : "times"} in known breaches.
              </strong>{" "}
              Do not use this password anywhere, and change it on any account that uses it.
            </p>
          )}
          {breach.state === "clean" && (
            <p
              role="status"
              className="rounded-card border border-blue-200 bg-blue-50 p-4 font-body text-[16px] leading-relaxed text-gray-800"
            >
              Not found in known breaches (that does not make it strong).
            </p>
          )}
          {breach.state === "error" && (
            <p role="alert" className="font-body text-[15px] text-[var(--color-danger)]">
              {breach.message}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
