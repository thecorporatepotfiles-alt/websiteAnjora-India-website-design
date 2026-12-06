/**
 * Request body parsing for the enquiry endpoint (server only).
 * Accepts JSON, URL-encoded and multipart bodies, enforces a byte limit while
 * streaming (Content-Length is not trusted), and returns a flat field map.
 */

export type RawFields = Map<string, string[]>;

export class BodyError extends Error {
  constructor(
    readonly code: 'too-large' | 'bad-request',
    readonly status: number,
  ) {
    super(code);
  }
}

async function readLimited(request: Request, maxBytes: number): Promise<Uint8Array<ArrayBuffer>> {
  const declared = Number(request.headers.get('content-length'));
  if (Number.isFinite(declared) && declared > maxBytes) throw new BodyError('too-large', 413);
  if (!request.body) return new Uint8Array();

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel().catch(() => {});
      throw new BodyError('too-large', 413);
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return bytes;
}

function add(fields: RawFields, key: string, value: string) {
  const list = fields.get(key);
  if (list) list.push(value);
  else fields.set(key, [value]);
}

function fromJson(text: string): RawFields {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new BodyError('bad-request', 400);
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new BodyError('bad-request', 400);

  const fields: RawFields = new Map();
  for (const [key, value] of Object.entries(data as Record<string, unknown>)) {
    const values = Array.isArray(value) ? value : [value];
    for (const v of values.slice(0, 50)) {
      if (typeof v === 'string') add(fields, key, v);
      else if (typeof v === 'number' || typeof v === 'boolean') add(fields, key, String(v));
    }
  }
  return fields;
}

/** Parse the request body into a field map, or throw a BodyError. */
export async function readFields(request: Request, maxBytes: number): Promise<{ fields: RawFields; isJson: boolean }> {
  const rawType = request.headers.get('content-type') ?? '';
  const type = rawType.toLowerCase();
  const bytes = await readLimited(request, maxBytes);

  if (type.startsWith('application/json')) {
    return { fields: fromJson(new TextDecoder().decode(bytes)), isJson: true };
  }

  if (type.startsWith('application/x-www-form-urlencoded')) {
    const fields: RawFields = new Map();
    for (const [key, value] of new URLSearchParams(new TextDecoder().decode(bytes))) add(fields, key, value);
    return { fields, isJson: false };
  }

  if (type.startsWith('multipart/form-data')) {
    let form: FormData;
    try {
      // The multipart boundary is case-sensitive: pass the header through untouched.
      form = await new Response(bytes, { headers: { 'content-type': rawType } }).formData();
    } catch {
      throw new BodyError('bad-request', 400);
    }
    const fields: RawFields = new Map();
    for (const [key, value] of form) {
      // Files are never expected — ignore them.
      if (typeof value === 'string') add(fields, key, value);
    }
    return { fields, isJson: false };
  }

  throw new BodyError('bad-request', 415);
}

/** First non-empty value of a field, or undefined. */
export function one(fields: RawFields, key: string): string | undefined {
  const value = fields.get(key)?.find((v) => v.trim() !== '');
  return value ?? undefined;
}

/** Every non-empty value of a field (deduplicated). */
export function all(fields: RawFields, key: string): string[] {
  const values = (fields.get(key) ?? []).flatMap((v) => v.split(',')).map((v) => v.trim()).filter(Boolean);
  return [...new Set(values)];
}

/** Checkbox / boolean semantics for HTML and JSON clients alike. */
export function isChecked(fields: RawFields, key: string): boolean {
  const value = one(fields, key)?.toLowerCase();
  return value === 'on' || value === 'true' || value === '1' || value === 'yes';
}
