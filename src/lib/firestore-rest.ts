/**
 * Firestore REST API helper – no credentials needed when rules are open.
 * Works in any Node.js / Edge / serverless environment (local dev + Vercel).
 */

const PROJECT_ID =
  process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ||
  process.env.VITE_FIREBASE_PROJECT_ID ||
  '';
const API_KEY =
  process.env.NEXT_PUBLIC_FIREBASE_API_KEY ||
  process.env.VITE_FIREBASE_API_KEY ||
  '';
const BASE =
  `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents`;

function assertConfigured() {
  if (!PROJECT_ID || !API_KEY) {
    throw new Error(
      'Missing Firebase configuration: set NEXT_PUBLIC_FIREBASE_PROJECT_ID and NEXT_PUBLIC_FIREBASE_API_KEY in .env'
    );
  }
}

// ── Type converters ───────────────────────────────────────────────────────────

function toValue(v: unknown): unknown {
  if (v === null || v === undefined) return { nullValue: null };
  if (typeof v === 'boolean') return { booleanValue: v };
  if (typeof v === 'number') {
    return Number.isInteger(v)
      ? { integerValue: String(v) }
      : { doubleValue: v };
  }
  if (typeof v === 'string') return { stringValue: v };
  if (Array.isArray(v))
    return { arrayValue: { values: v.map(toValue) } };
  if (typeof v === 'object') {
    const fields: Record<string, unknown> = {};
    for (const [k, val] of Object.entries(v as Record<string, unknown>)) {
      fields[k] = toValue(val);
    }
    return { mapValue: { fields } };
  }
  return { stringValue: String(v) };
}

function fromValue(v: Record<string, unknown>): unknown {
  if ('nullValue' in v) return null;
  if ('booleanValue' in v) return v.booleanValue;
  if ('integerValue' in v) return parseInt(v.integerValue as string, 10);
  if ('doubleValue' in v) return v.doubleValue;
  if ('stringValue' in v) return v.stringValue;
  if ('arrayValue' in v) {
    const arr = (v.arrayValue as any).values as unknown[] | undefined;
    return (arr || []).map((x) => fromValue(x as Record<string, unknown>));
  }
  if ('mapValue' in v) {
    return fromDoc((v.mapValue as any).fields || {});
  }
  return null;
}

function toDoc(obj: Record<string, unknown>) {
  const fields: Record<string, unknown> = {};
  for (const [k, val] of Object.entries(obj)) {
    if (val !== undefined) fields[k] = toValue(val);
  }
  return { fields };
}

function fromDoc(fields: Record<string, unknown>) {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(fields)) {
    out[k] = fromValue(v as Record<string, unknown>);
  }
  return out;
}

// ── Public API ────────────────────────────────────────────────────────────────

/** Fetch all documents in a collection. */
export async function restGetCollection(
  col: string
): Promise<Array<Record<string, unknown>>> {
  assertConfigured();
  const url = `${BASE}/${col}?key=${API_KEY}&pageSize=500`;
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error(`Firestore GET ${col} failed: ${await res.text()}`);
  const data = await res.json();
  if (!data.documents) return [];
  return (data.documents as any[]).map((doc: any) => ({
    id: (doc.name as string).split('/').pop(),
    ...fromDoc(doc.fields || {}),
  }));
}

/** Fetch a single document by collection and ID. */
export async function restGetDoc(
  col: string,
  docId: string
): Promise<Record<string, unknown> | null> {
  assertConfigured();
  const url = `${BASE}/${col}/${docId}?key=${API_KEY}`;
  const res = await fetch(url, { cache: 'no-store' });
  if (res.status === 404) return null;
  if (!res.ok) return null;
  const data = await res.json();
  if (!data.fields) return null;
  return {
    id: (data.name as string).split('/').pop(),
    ...fromDoc(data.fields || {}),
  };
}

/** Write (create or overwrite) a document by ID. */
export async function restSetDoc(
  col: string,
  docId: string,
  data: Record<string, unknown>
): Promise<void> {
  assertConfigured();
  const url = `${BASE}/${col}/${docId}?key=${API_KEY}`;
  const res = await fetch(url, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(toDoc(data)),
  });
  if (!res.ok) throw new Error(`Firestore PATCH ${col}/${docId} failed: ${await res.text()}`);
}

/** Query documents by a single field equality. */
export async function restQueryWhere(
  col: string,
  field: string,
  value: string
): Promise<Array<Record<string, unknown>>> {
  assertConfigured();
  const url = `${BASE}:runQuery?key=${API_KEY}`;
  const body = {
    structuredQuery: {
      from: [{ collectionId: col }],
      where: {
        fieldFilter: {
          field: { fieldPath: field },
          op: 'EQUAL',
          value: { stringValue: value },
        },
      },
      limit: 1,
    },
  };
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`Firestore query failed: ${await res.text()}`);
  const rows = await res.json();
  return (rows as any[])
    .filter((r: any) => r.document)
    .map((r: any) => ({
      id: (r.document.name as string).split('/').pop(),
      ...fromDoc(r.document.fields || {}),
    }));
}

