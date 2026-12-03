/**
 * Minimal client for the data.gov.in resource API (https://api.data.gov.in).
 * Needs DATA_GOV_API_KEY. DATA_GOV_API_BASE overrides the host (used in tests).
 */
const PAGE_SIZE = 1000;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function requireApiKey() {
  if (!process.env.DATA_GOV_API_KEY) {
    console.error(
      "DATA_GOV_API_KEY is not set. Get a free key from your data.gov.in account (My Account) " +
        "and add DATA_GOV_API_KEY=... to backend/.env."
    );
    process.exit(1);
  }
}

async function fetchPage(resourceId, offset) {
  const base = process.env.DATA_GOV_API_BASE || "https://api.data.gov.in";
  const params = new URLSearchParams({
    "api-key": process.env.DATA_GOV_API_KEY,
    format: "json",
    offset: String(offset),
    limit: String(PAGE_SIZE),
  });

  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(`${base}/resource/${resourceId}?${params}`, {
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(60000),
      });
      const body = await res.json().catch(() => null);

      // Bad keys and unknown resources won't fix themselves; fail straight away.
      if (res.status === 401 || res.status === 403 || res.status === 404) {
        throw Object.assign(
          new Error(
            `data.gov.in refused the request (${res.status}): ${body?.message || body?.error || "check DATA_GOV_API_KEY"}`
          ),
          { fatal: true }
        );
      }
      if (!res.ok || !body || !Array.isArray(body.records)) {
        throw new Error(
          `Unexpected response (${res.status}): ${body?.message || body?.error || "no records field"}`
        );
      }
      return body;
    } catch (err) {
      if (err.fatal || attempt >= 5) throw err;
      const wait = 2 ** attempt * 1000;
      console.warn(`\n  Request at offset ${offset} failed (${err.message}). Retrying in ${wait / 1000}s…`);
      await sleep(wait);
    }
  }
}

/**
 * Yields every record of a resource. Each record carries both its field ids and,
 * where different, its human-readable field names as keys.
 */
export async function* fetchAllRecords(resourceId, { label = "records" } = {}) {
  let offset = 0;
  let total = Infinity;
  let names = null;

  while (offset < total) {
    const page = await fetchPage(resourceId, offset);
    total = Number(page.total) || 0;
    if (offset === 0) console.log(`data.gov.in reports ${total} ${label}. Fetching…`);

    names ??= Object.fromEntries((page.field || []).map((f) => [f.id, f.name || f.id]));
    if (!page.records.length) break;

    for (const record of page.records) {
      yield Object.fromEntries(
        Object.entries(record).flatMap(([id, value]) =>
          names[id] && names[id] !== id ? [[id, value], [names[id], value]] : [[id, value]]
        )
      );
    }
    offset += page.records.length;
    await sleep(250); // be gentle with the public API
  }
}
