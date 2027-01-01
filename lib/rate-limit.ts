const LIMIT = 5;
const WINDOW_S = 60 * 60;
const MAX_KEYS = 5000;
const hits = new Map<string, { n: number; reset: number }>();

function local(key: string) {
  const now = Date.now();
  const e = hits.get(key);
  if (e && e.reset > now) return ++e.n <= LIMIT;
  if (hits.size >= MAX_KEYS) for (const [k, v] of hits) if (v.reset <= now) hits.delete(k);
  if (hits.size >= MAX_KEYS) hits.delete(hits.keys().next().value!);
  hits.set(key, { n: 1, reset: now + WINDOW_S * 1000 });
  return true;
}

/** Five messages an hour per address. Shared across instances when Upstash is configured. */
export async function allow(ip: string): Promise<boolean> {
  const { UPSTASH_REDIS_REST_URL: url, UPSTASH_REDIS_REST_TOKEN: token } = process.env;
  if (!url || !token) return local(ip);
  const key = `contact:${ip}`;
  try {
    const r = await fetch(`${url}/multi-exec`, {
      method: "POST", headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(3000),
      body: JSON.stringify([["INCR", key], ["EXPIRE", key, WINDOW_S, "NX"]]),
    });
    if (!r.ok) throw new Error(`Upstash ${r.status}`);
    const [count] = (await r.json()) as { result: number }[];
    return count.result <= LIMIT;
  } catch (e) {
    console.error("rate limit store unavailable, using local limit", e);
    return local(ip);
  }
}
