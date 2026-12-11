// Copy every object of the four Wediza buckets from one S3-compatible store to another (Supabase -> Cloudflare R2).
// Dry run by default. It never deletes anything and never overwrites a file that already matches in size.
//   SRC_S3_ENDPOINT SRC_S3_REGION SRC_S3_ACCESS_KEY_ID SRC_S3_SECRET_ACCESS_KEY
//   DST_S3_ENDPOINT DST_S3_REGION DST_S3_ACCESS_KEY_ID DST_S3_SECRET_ACCESS_KEY
//   node scripts/migrate-storage.mjs            # lists what would be copied
//   node scripts/migrate-storage.mjs --apply    # copies
//   node scripts/migrate-storage.mjs --apply --only=wedding-public
import { GetObjectCommand, HeadObjectCommand, ListObjectsV2Command, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { mkdirSync, writeFileSync } from "node:fs";

const BUCKETS = ["customer-private", "wedding-public", "deliverables", "studio-assets"];
const apply = process.argv.includes("--apply");
const only = process.argv.find((a) => a.startsWith("--only="))?.slice(7);

function client(prefix) {
  const e = (k) => process.env[`${prefix}_S3_${k}`];
  if (!e("ENDPOINT") || !e("ACCESS_KEY_ID") || !e("SECRET_ACCESS_KEY")) throw new Error(`Set ${prefix}_S3_ENDPOINT, ${prefix}_S3_ACCESS_KEY_ID and ${prefix}_S3_SECRET_ACCESS_KEY`);
  return new S3Client({
    endpoint: e("ENDPOINT"), region: e("REGION") || "auto", forcePathStyle: true,
    credentials: { accessKeyId: e("ACCESS_KEY_ID"), secretAccessKey: e("SECRET_ACCESS_KEY") },
    requestChecksumCalculation: "WHEN_REQUIRED", responseChecksumValidation: "WHEN_REQUIRED",
  });
}
const src = client("SRC");
const dst = client("DST");
if (process.env.SRC_S3_ENDPOINT === process.env.DST_S3_ENDPOINT) throw new Error("Source and destination are the same endpoint");

async function* list(bucket) {
  let token;
  do {
    const r = await src.send(new ListObjectsV2Command({ Bucket: bucket, ContinuationToken: token }));
    for (const o of r.Contents ?? []) yield { key: o.Key, size: o.Size ?? 0 };
    token = r.IsTruncated ? r.NextContinuationToken : undefined;
  } while (token);
}

async function copyOne(bucket, { key, size }) {
  try {
    const head = await dst.send(new HeadObjectCommand({ Bucket: bucket, Key: key }));
    if (head.ContentLength === size) return "skipped";
  } catch (e) {
    if (e?.$metadata?.httpStatusCode !== 404) throw e;
  }
  if (!apply) return "would-copy";
  const got = await src.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
  const body = await got.Body.transformToByteArray();
  if (body.length !== size) throw new Error(`size mismatch reading ${key}: ${body.length} of ${size}`);
  await dst.send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: body, ContentType: got.ContentType, CacheControl: got.CacheControl }));
  const check = await dst.send(new HeadObjectCommand({ Bucket: bucket, Key: key }));
  if (check.ContentLength !== size) throw new Error(`size mismatch after writing ${key}`);
  return "copied";
}

const report = { apply, buckets: {}, failures: [] };
for (const bucket of BUCKETS.filter((b) => !only || b === only)) {
  const tally = { copied: 0, "would-copy": 0, skipped: 0, failed: 0, bytes: 0 };
  const queue = [];
  for await (const o of list(bucket)) queue.push(o);
  await Promise.all(Array.from({ length: 4 }, async () => {
    for (let o = queue.shift(); o; o = queue.shift()) {
      try {
        const r = await copyOne(bucket, o);
        tally[r]++;
        if (r !== "skipped") tally.bytes += o.size;
      } catch (e) {
        tally.failed++;
        report.failures.push({ bucket, key: o.key, error: String(e?.message ?? e).slice(0, 200) });
      }
    }
  }));
  report.buckets[bucket] = tally;
  console.log(bucket.padEnd(18), JSON.stringify(tally));
}
mkdirSync("test-results", { recursive: true });
const out = `test-results/storage-migration-${new Date().toISOString().slice(0, 10)}${apply ? "" : "-dryrun"}.json`;
writeFileSync(out, JSON.stringify(report, null, 1));
console.log(apply ? "Applied." : "Dry run only. Nothing was written.", "Report:", out);
process.exit(report.failures.length ? 1 : 0);
