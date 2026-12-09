/**
 * Redaction applied to every log row before it is written anywhere (Postgres or stdout).
 * Pure functions, no dependencies: safe to import from tests and from the proxy.
 *
 * Two passes:
 *  1. By key: any object key that looks sensitive has its whole value replaced.
 *  2. By pattern: every string (keys kept) is scrubbed of emails, phone numbers, customer link
 *     tokens, bearer tokens, JWTs and signed-URL query strings.
 */

export const REDACTED = "[REDACTED]";

/** Keys whose values are never stored. Matched case-insensitively against the whole key, ignoring _ and -. */
const SENSITIVE_KEY =
  /^(pass(word)?|pwd|newpassword|currentpassword|secret|clientsecret|token|accesstoken|refreshtoken|idtoken|apikey|key|privatekey|cookie|cookies|setcookie|authorization|auth|session|sessionid|sessiontoken|signature|sig|otp|pin|cvv|card|cardnumber|email|emails|emailaddress|phone|phones|mobile|whatsapp|contactnumber|tel|telephone|xamzsignature|xamzcredential|xamzsecuritytoken)$/i;

/** Keys that merely end in these words are sensitive too (e.g. bride_phone, owner_email, upload_token). */
const SENSITIVE_SUFFIX = /(password|secret|token|apikey|cookie|phone|phonenumber|mobile|mobilenumber|email|whatsapp|whatsappnumber|signature)$/i;

export function isSensitiveKey(key: string): boolean {
  const k = key.replace(/[_\-\s.]/g, "");
  return SENSITIVE_KEY.test(k) || SENSITIVE_SUFFIX.test(k);
}

const PATTERNS: [RegExp, string | ((m: string, ...g: string[]) => string)][] = [
  // Customer link tokens: /f/<token>, /p/<token>, /api/f/<token>/..., /api/p/<token>/...
  [/(\/(?:api\/)?[fp]\/)[A-Za-z0-9_-]{16,}/g, `$1${REDACTED}`],
  // Signed URLs (S3 presigned, any X-Amz-* or Signature/Expires query): drop the whole query string.
  [/(https?:\/\/[^\s"'?#]+)\?[^\s"'#]*(?:X-Amz-|Signature=|signature=|Expires=|token=|sig=)[^\s"'#]*/g, `$1?${REDACTED}`],
  // Authorization header values.
  [/\b(Bearer|Basic)\s+[A-Za-z0-9._~+/=-]{8,}/gi, `$1 ${REDACTED}`],
  // JWTs.
  [/\beyJ[A-Za-z0-9_-]{5,}\.[A-Za-z0-9_-]{5,}\.[A-Za-z0-9_-]{5,}\b/g, REDACTED],
  // Emails.
  [/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, "[email]"],
  // Phone numbers: optional +country, 10–13 digits allowing spaces/dashes. Avoids ISO dates and UUID chunks.
  [/(?<![\w-])\+?\(?\d[\d\s().-]{7,18}\d(?![\w-])/g, (m) => {
    const digits = m.replace(/\D/g, "").length;
    return digits >= 10 && digits <= 13 && !/^\d{4}-\d{2}-\d{2}/.test(m) ? "[phone]" : m;
  }],
  // key=value pairs inside free text (query strings, error messages).
  [/\b(password|passwd|pwd|token|secret|api[_-]?key|session|cookie)=([^\s&"';]+)/gi, `$1=${REDACTED}`],
];

/** Scrub sensitive patterns from one string. */
export function redactString(s: string): string {
  let out = s;
  for (const [re, rep] of PATTERNS) out = out.replace(re, rep as never);
  return out;
}

const MAX_DEPTH = 6;
const MAX_STRING = 4000;
const MAX_KEYS = 100;
const MAX_ITEMS = 50;

/**
 * Deep-redacted, JSON-safe copy of any value. Never throws; truncates large or deep values,
 * breaks cycles, and turns Errors, Dates, Maps, Buffers and functions into plain data.
 */
export function redact(value: unknown, depth = 0, seen = new WeakSet<object>()): unknown {
  try {
    if (value == null) return value ?? null;
    if (typeof value === "string") return redactString(value.length > MAX_STRING ? `${value.slice(0, MAX_STRING)}…` : value);
    if (typeof value === "number") return Number.isFinite(value) ? value : String(value);
    if (typeof value === "boolean") return value;
    if (typeof value === "bigint") return value.toString();
    if (typeof value === "function" || typeof value === "symbol") return undefined;
    if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value.toISOString();
    if (typeof value !== "object") return String(value);
    if (seen.has(value)) return "[circular]";
    if (depth >= MAX_DEPTH) return "[truncated]";
    seen.add(value);
    if (value instanceof Error) return { name: value.name, message: redactString(value.message) };
    if (typeof Buffer !== "undefined" && Buffer.isBuffer(value)) return `[${value.length} bytes]`;
    if (value instanceof ArrayBuffer || ArrayBuffer.isView(value)) return "[binary]";
    if (value instanceof Map) return redact(Object.fromEntries(value), depth, seen);
    if (value instanceof Set) return redact([...value], depth, seen);
    if (typeof FormData !== "undefined" && value instanceof FormData) return "[form data]"; // never log request bodies
    if (Array.isArray(value)) {
      const items = value.slice(0, MAX_ITEMS).map((v) => redact(v, depth + 1, seen));
      if (value.length > MAX_ITEMS) items.push(`[+${value.length - MAX_ITEMS} more]`);
      return items;
    }
    const out: Record<string, unknown> = {};
    let n = 0;
    for (const [k, v] of Object.entries(value)) {
      if (n++ >= MAX_KEYS) {
        out["…"] = "[more keys truncated]";
        break;
      }
      const key = redactString(k);
      if (isSensitiveKey(k)) out[key] = v == null || v === "" ? v : REDACTED;
      else {
        const r = redact(v, depth + 1, seen);
        if (r !== undefined) out[key] = r;
      }
    }
    return out;
  } catch {
    return "[unserializable]";
  }
}

/** IPv4 → a.b.c.0, IPv6 → first three groups. Enough to spot abuse, not enough to identify a person. */
export function truncateIp(ip: string | null | undefined): string | null {
  if (!ip) return null;
  const v = ip.trim();
  const v4 = v.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.\d{1,3}$/);
  if (v4) return `${v4[1]}.${v4[2]}.${v4[3]}.0`;
  if (v === "::1") return v;
  if (v.includes(":")) {
    const mapped = v.match(/::ffff:(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})$/i);
    if (mapped) return truncateIp(mapped[1]);
    const groups = v.split(":").filter(Boolean).slice(0, 3);
    return groups.length ? `${groups.join(":")}::` : null;
  }
  return null;
}

/** Route with customer tokens removed and the query string dropped. */
export function redactRoute(path: string | null | undefined): string | null {
  if (!path) return null;
  return redactString(path.split("?")[0]).slice(0, 300);
}

/**
 * Field-level diff of two records: `{ field: [before, after] }` for every key in `keys`
 * (or every key of either) whose JSON value changed. Values are redacted by key name.
 */
export function diffRecords(
  before: Record<string, unknown> | null | undefined,
  after: Record<string, unknown> | null | undefined,
  keys?: readonly string[],
): Record<string, [unknown, unknown]> {
  const b = before ?? {};
  const a = after ?? {};
  const all = keys ?? [...new Set([...Object.keys(b), ...Object.keys(a)])];
  const out: Record<string, [unknown, unknown]> = {};
  for (const k of all) {
    const bv = norm(b[k]);
    const av = norm(a[k]);
    if (stableJson(bv) === stableJson(av)) continue; // jsonb reorders keys: compare key-order-independently
    out[k] = isSensitiveKey(k) ? [REDACTED, REDACTED] : [bv, av];
  }
  return out;
}

function norm(v: unknown): unknown {
  if (v === undefined || v === "") return null;
  if (v instanceof Date) return v.toISOString();
  return v;
}

/** JSON with object keys sorted at every depth, for order-independent equality. */
function stableJson(v: unknown): string {
  return JSON.stringify(v, (_k, x) =>
    x && typeof x === "object" && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map((k) => [k, (x as Record<string, unknown>)[k]])) : x,
  );
}
