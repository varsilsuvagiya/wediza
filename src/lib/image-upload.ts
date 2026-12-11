/**
 * Browser-side photo preparation and upload with progress. No imports: this file is loaded as-is by the tests.
 *
 * Why: Vercel rejects request bodies over 4.5 MB before the app sees them (FUNCTION_PAYLOAD_TOO_LARGE), and phone
 * photos are usually 3-8 MB. Photos are shrunk in the browser to about 3-4 MB (aspect ratio kept, orientation applied,
 * location data dropped by the re-draw). The server still validates the real file type and size and re-encodes it.
 * Temporary: direct-to-R2 upload will replace this flow.
 */

/** Largest file we send. The request also carries form fields, so this leaves headroom under 4.5 MB. */
export const TARGET_BYTES = 3_800_000;
/** Largest original we are willing to decode in the browser (a 30 MB JPEG is roughly a 50 megapixel photo). */
export const MAX_INPUT_BYTES = 30 * 1024 * 1024;

/** Longest side and JPEG quality to try, best first. Each step is smaller than the one before. */
export const COMPRESSION_STEPS: readonly { edge: number; quality: number }[] = [
  { edge: 2800, quality: 0.88 },
  { edge: 2400, quality: 0.82 },
  { edge: 2000, quality: 0.78 },
  { edge: 1600, quality: 0.72 },
  { edge: 1280, quality: 0.68 },
];

export type PrepareErrorCode = "too_large" | "unreadable" | "heic" | "unsupported_type";
export class PrepareError extends Error {
  constructor(readonly code: PrepareErrorCode) {
    super(code);
    this.name = "PrepareError";
  }
}

/** Dimensions that fit inside `edge` on the longest side, same aspect ratio, never enlarged. */
export function scaleToFit(width: number, height: number, edge: number): { width: number; height: number } {
  const longest = Math.max(width, height);
  if (longest <= edge) return { width, height };
  const k = edge / longest;
  return { width: Math.max(1, Math.round(width * k)), height: Math.max(1, Math.round(height * k)) };
}

const isHeic = (f: File) => /^image\/hei[cf]$/i.test(f.type) || /\.hei[cf]$/i.test(f.name);
const SENDABLE = /^image\/(jpeg|png|webp)$/i;

async function decode(file: File): Promise<{ source: CanvasImageSource; width: number; height: number; release: () => void }> {
  try {
    // "from-image" applies the EXIF rotation, so a portrait phone photo is not sent sideways.
    const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
    return { source: bmp, width: bmp.width, height: bmp.height, release: () => bmp.close() };
  } catch {
    // Older browsers: an <img> applies the rotation by itself.
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.decoding = "async";
      img.src = url;
      await img.decode();
      return { source: img, width: img.naturalWidth, height: img.naturalHeight, release: () => URL.revokeObjectURL(url) };
    } catch {
      URL.revokeObjectURL(url);
      throw new PrepareError(isHeic(file) ? "heic" : "unreadable");
    }
  }
}

const toBlob = (canvas: HTMLCanvasElement, quality: number) =>
  new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));

/**
 * Returns a file that is safe to send: the original when it is already small enough, otherwise a JPEG of about
 * 3-4 MB. Throws PrepareError with a code the form turns into a translated message.
 */
export async function prepareImage(file: File): Promise<File> {
  if (file.size > MAX_INPUT_BYTES) throw new PrepareError("too_large");
  if (file.size > 0 && file.size <= TARGET_BYTES && SENDABLE.test(file.type)) return file;

  const img = await decode(file);
  try {
    if (!img.width || !img.height) throw new PrepareError("unreadable");
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new PrepareError("unreadable");
    for (const step of COMPRESSION_STEPS) {
      const { width, height } = scaleToFit(img.width, img.height, step.edge);
      canvas.width = width;
      canvas.height = height;
      ctx.fillStyle = "#ffffff"; // transparent PNGs would otherwise turn black in a JPEG
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img.source, 0, 0, width, height);
      const blob = await toBlob(canvas, step.quality);
      if (blob && blob.size <= TARGET_BYTES) {
        const name = (file.name.replace(/\.[^.]+$/, "") || "photo") + ".jpg";
        return new File([blob], name, { type: "image/jpeg", lastModified: Date.now() });
      }
    }
    throw new PrepareError("too_large");
  } finally {
    img.release();
  }
}

export type UploadOutcome = { ok: true; json: Record<string, unknown> } | { ok: false; code: string };

/**
 * POST a form with upload progress (fetch cannot report it). The result is never thrown: a failed upload is
 * { ok: false, code } with one of the server's codes, or "network" / "timeout" when no answer arrived.
 * A platform rejection that is not JSON (Vercel's 413) maps to "too_large".
 */
export function postWithProgress(url: string, body: FormData, onProgress: (percent: number) => void, timeoutMs = 120_000): Promise<UploadOutcome> {
  return new Promise((resolve) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", url);
    xhr.timeout = timeoutMs;
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && e.total > 0) onProgress(Math.min(100, Math.round((e.loaded / e.total) * 100)));
    };
    xhr.onerror = () => resolve({ ok: false, code: "network" });
    xhr.ontimeout = () => resolve({ ok: false, code: "timeout" });
    xhr.onload = () => {
      let json: Record<string, unknown> | null = null;
      try {
        json = JSON.parse(xhr.responseText) as Record<string, unknown>;
      } catch {
        json = null;
      }
      if (xhr.status >= 200 && xhr.status < 300 && json) return resolve({ ok: true, json });
      if (typeof json?.error === "string") return resolve({ ok: false, code: json.error });
      if (xhr.status === 413) return resolve({ ok: false, code: "too_large" });
      if (xhr.status === 429) return resolve({ ok: false, code: "rate_limited" });
      resolve({ ok: false, code: "server" });
    };
    xhr.send(body);
  });
}

/** PUT a file straight to the store with a presigned link, reporting progress. Never throws. */
export function putWithProgress(url: string, file: Blob, headers: Record<string, string>, onProgress: (percent: number) => void, timeoutMs = 300_000): Promise<{ ok: true; etag: string | null } | { ok: false; code: string }> {
  return new Promise((resolve) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    xhr.timeout = timeoutMs;
    for (const [k, v] of Object.entries(headers)) xhr.setRequestHeader(k, v); // must match what the link was signed for
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && e.total > 0) onProgress(Math.min(100, Math.round((e.loaded / e.total) * 100)));
    };
    xhr.onerror = () => resolve({ ok: false, code: "network" });
    xhr.ontimeout = () => resolve({ ok: false, code: "timeout" });
    xhr.onload = () => resolve(xhr.status >= 200 && xhr.status < 300 ? { ok: true, etag: xhr.getResponseHeader("ETag") } : { ok: false, code: "upload_failed" });
    xhr.send(file);
  });
}

async function postJson(url: string, body: unknown): Promise<UploadOutcome> {
  try {
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    let json: Record<string, unknown> | null = null;
    try {
      json = (await res.json()) as Record<string, unknown>;
    } catch {
      json = null;
    }
    if (res.ok && json) return { ok: true, json };
    if (typeof json?.error === "string") return { ok: false, code: json.error };
    return { ok: false, code: res.status === 413 ? "too_large" : res.status === 429 ? "rate_limited" : "server" };
  } catch {
    return { ok: false, code: "network" };
  }
}

/** Whether the server accepts direct-to-storage uploads; learned from the first answer and kept for the page's life. */
let directAvailable: boolean | null = null;
export function resetDirectUploadProbe(): void {
  directAvailable = null;
}

/**
 * Upload one prepared photo for a form. Direct to storage when the server offers it (no 4.5 MB request limit; the server then
 * verifies what arrived), otherwise through the server as before. Progress is 0-100 across all steps.
 */
export async function uploadPhoto(token: string, field: string, file: File, onProgress: (percent: number) => void): Promise<UploadOutcome> {
  const base = `/api/f/${encodeURIComponent(token)}/upload`;
  if (directAvailable !== false) {
    const init = await postJson(`${base}/init`, { field, size: file.size, type: file.type });
    if (!init.ok && init.code === "direct_upload_unavailable") directAvailable = false;
    else {
      directAvailable = true;
      if (!init.ok) return init;
      const put = await putWithProgress(String(init.json.url), file, init.json.headers as Record<string, string>, (p) => onProgress(Math.round(p * 0.9)));
      if (!put.ok) return put;
      onProgress(95);
      const done = await postJson(`${base}/complete`, { claim: init.json.claim });
      if (done.ok) onProgress(100);
      return done;
    }
  }
  const body = new FormData();
  body.set("field", field);
  body.set("file", file);
  return postWithProgress(base, body, onProgress);
}

/**
 * Upload music or video for a wedding straight to storage (admin only). Small files are one PUT; large ones go in parts, each part
 * retried twice on a dropped connection. The server verifies the real file type and size before keeping it. When the server has no
 * direct upload the code is "direct_upload_unavailable" and the caller uses the old route.
 */
export async function uploadAdminMedia(weddingId: string, kind: "music" | "video", file: File, onProgress: (percent: number) => void): Promise<UploadOutcome> {
  const base = `/api/admin/projects/${encodeURIComponent(weddingId)}/media`;
  const init = await postJson(`${base}/init`, { kind, size: file.size, type: file.type });
  if (!init.ok) return init;
  const parts: { partNumber: number; etag: string }[] = [];
  const single = init.json.single as { url: string; headers: Record<string, string> } | null;
  const multi = init.json.multipart as { partBytes: number; urls: string[] } | null;
  if (single) {
    const put = await putWithProgress(single.url, file, single.headers, (p) => onProgress(Math.round(p * 0.95)));
    if (!put.ok) return put;
  } else if (multi) {
    for (let i = 0; i < multi.urls.length; i++) {
      const slice = file.slice(i * multi.partBytes, Math.min((i + 1) * multi.partBytes, file.size));
      let put: Awaited<ReturnType<typeof putWithProgress>> = { ok: false, code: "network" };
      for (let attempt = 0; attempt < 3 && !put.ok && (put.code === "network" || put.code === "timeout"); attempt++) {
        put = await putWithProgress(multi.urls[i], slice, {}, (p) => onProgress(Math.round(((i * multi.partBytes + (p / 100) * slice.size) / file.size) * 95)));
      }
      if (!put.ok) return put;
      if (!put.etag) return { ok: false, code: "upload_failed" }; // the store's CORS must expose ETag (see workers/media/README.md)
      parts.push({ partNumber: i + 1, etag: put.etag.replace(/"/g, "") });
    }
  } else {
    return { ok: false, code: "server" };
  }
  onProgress(97);
  const done = await postJson(`${base}/complete`, { claim: init.json.claim, ...(parts.length ? { parts } : {}) });
  if (done.ok) onProgress(100);
  return done;
}
