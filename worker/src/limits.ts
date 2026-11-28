/**
 * Abuse protection that works without any manual setup: the Rate Limiting
 * bindings declared in wrangler.jsonc, an in-memory fallback per isolate,
 * and a short result cache so repeated checks of one site cost one fetch.
 */

import type { Env, RateLimiter } from "./common";

export type LimitClass = "tool" | "lead";

/** Per IP per minute, per isolate. Generous: only a fallback for the binding. */
const MEMORY_LIMITS: Record<LimitClass, number> = { tool: 20, lead: 5 };
const WINDOW_MS = 60_000;

const memoryHits = new Map<string, { start: number; count: number }>();

/**
 * Fixed window in this isolate's memory. Isolates are short-lived and many,
 * so this only stops a single client hammering one location, which is the
 * common case for a script pointed at the endpoint.
 */
function overMemoryLimit(key: string, max: number, now: number): boolean {
  if (memoryHits.size > 5000) {
    for (const [k, v] of memoryHits) if (now - v.start >= WINDOW_MS) memoryHits.delete(k);
    if (memoryHits.size > 5000) memoryHits.clear();
  }
  const entry = memoryHits.get(key);
  if (!entry || now - entry.start >= WINDOW_MS) {
    memoryHits.set(key, { start: now, count: 1 });
    return false;
  }
  entry.count += 1;
  return entry.count > max;
}

/** True when this IP should be turned away for this class of request. */
export async function overLimit(env: Env, cls: LimitClass, ip: string): Promise<boolean> {
  const key = `${cls}:${ip}`;
  if (overMemoryLimit(key, MEMORY_LIMITS[cls], Date.now())) return true;
  const binding: RateLimiter | undefined = cls === "tool" ? env.TOOL_LIMITER : env.LEAD_LIMITER;
  if (!binding) return false;
  try {
    const { success } = await binding.limit({ key });
    return !success;
  } catch {
    // A limiter outage must not take the forms down with it.
    return false;
  }
}

/**
 * Results kept in memory too: the Cache API only does something for Workers
 * on a custom domain, and this one is served from workers.dev today.
 */
const memoryResults = new Map<string, { expires: number; body: string }>();
const RESULT_TTL_SECONDS = 3600;

type CacheLike = {
  match(request: Request): Promise<Response | undefined>;
  put(request: Request, response: Response): Promise<void>;
};

function defaultCache(): CacheLike | null {
  const store = (globalThis as { caches?: { default?: CacheLike } }).caches;
  return store?.default ?? null;
}

/**
 * Synthetic GET key under a host we do not serve, so it can never collide
 * with a real cached page.
 */
function cacheRequest(key: string): Request {
  return new Request(`https://tool-cache.maasec.invalid/${encodeURIComponent(key)}`, { method: "GET" });
}

export async function readCached<T>(key: string): Promise<T | null> {
  const now = Date.now();
  const mem = memoryResults.get(key);
  if (mem && mem.expires > now) return JSON.parse(mem.body) as T;
  try {
    const hit = await defaultCache()?.match(cacheRequest(key));
    if (hit) return (await hit.json()) as T;
  } catch {
    // Cache trouble only costs a fresh check.
  }
  return null;
}

export async function writeCached(key: string, value: unknown, ttlSeconds = RESULT_TTL_SECONDS): Promise<void> {
  const body = JSON.stringify(value);
  if (memoryResults.size > 200) memoryResults.clear();
  memoryResults.set(key, { expires: Date.now() + ttlSeconds * 1000, body });
  try {
    await defaultCache()?.put(
      cacheRequest(key),
      new Response(body, {
        headers: { "Content-Type": "application/json", "Cache-Control": `public, max-age=${ttlSeconds}` },
      }),
    );
  } catch {
    // Same as above.
  }
}
