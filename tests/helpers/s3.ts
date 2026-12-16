import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import S3rver from "s3rver";

/**
 * The object store the storage tests run against.
 *   default                  an in-process S3-compatible server (s3rver): fast, no account needed
 *   TEST_S3_ENDPOINT set     the REAL store, i.e. Cloudflare R2 staging buckets:  npm run test:staging
 *     TEST_S3_ENDPOINT=https://<account>.r2.cloudflarestorage.com  TEST_S3_ACCESS_KEY_ID  TEST_S3_SECRET_ACCESS_KEY
 *     TEST_R2_PRIVATE=wediza-private-staging  TEST_R2_PUBLISHED=wediza-published-staging
 * The tests EMPTY their buckets between cases, so against a real store they refuse any bucket whose name does not end in
 * "-staging" or "-test": a wrong .env can never wipe production.
 */
export const REAL_STORE = !!process.env.TEST_S3_ENDPOINT;

export async function startStore(): Promise<{ env: Record<string, string>; stop: () => Promise<void> }> {
  if (REAL_STORE) {
    const priv = process.env.TEST_R2_PRIVATE ?? "";
    const pub = process.env.TEST_R2_PUBLISHED ?? "";
    for (const b of [priv, pub]) {
      if (!/-(staging|test)$/.test(b)) throw new Error(`Refusing to run the storage tests against bucket "${b}": its name must end in -staging or -test.`);
    }
    const { TEST_S3_ACCESS_KEY_ID: key, TEST_S3_SECRET_ACCESS_KEY: secret } = process.env;
    if (!key || !secret) throw new Error("Set TEST_S3_ACCESS_KEY_ID and TEST_S3_SECRET_ACCESS_KEY");
    return {
      env: { S3_ENDPOINT: process.env.TEST_S3_ENDPOINT!, S3_REGION: process.env.TEST_S3_REGION || "auto", S3_ACCESS_KEY_ID: key, S3_SECRET_ACCESS_KEY: secret, R2_PRIVATE_BUCKET: priv, R2_PUBLISHED_BUCKET: pub },
      stop: async () => {},
    };
  }
  const dir = mkdtempSync(join(tmpdir(), "wz-s3-"));
  const server = new S3rver({ port: 0, address: "127.0.0.1", silent: true, directory: dir, configureBuckets: [{ name: "wediza-private-test", configs: [] }, { name: "wediza-published-test", configs: [] }] });
  const addr = await server.run();
  return {
    env: { S3_ENDPOINT: `http://127.0.0.1:${addr.port}`, S3_REGION: "us-east-1", S3_ACCESS_KEY_ID: "S3RVER", S3_SECRET_ACCESS_KEY: "S3RVER", R2_PRIVATE_BUCKET: "wediza-private-test", R2_PUBLISHED_BUCKET: "wediza-published-test" },
    stop: async () => {
      await server.close();
      rmSync(dir, { recursive: true, force: true });
    },
  };
}
