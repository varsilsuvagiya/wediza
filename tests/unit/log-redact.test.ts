import { describe, expect, it } from "vitest";
import { diffRecords, redact, redactRoute, redactString, truncateIp, REDACTED } from "@/lib/log/redact";
import { buildRow } from "@/lib/log/core";

const TOKEN = "Ab3dEfGhIjKlMnOpQrStUvWxYz0123456789_-abcd"; // 43-char base64url like generateToken()

describe("redaction", () => {
  it("removes customer link tokens from paths and URLs", () => {
    expect(redactString(`/f/${TOKEN}`)).toBe(`/f/${REDACTED}`);
    expect(redactString(`https://wediza.in/p/${TOKEN}?x=1`)).not.toContain(TOKEN);
    expect(redactString(`/api/f/${TOKEN}/upload`)).toBe(`/api/f/${REDACTED}/upload`);
    expect(redactRoute(`/p/${TOKEN}?utm=1`)).toBe(`/p/${REDACTED}`);
  });

  it("removes emails and phone numbers from free text", () => {
    const s = redactString("Contact priya.shah+wed@example.co.in or +91 98765 43210 / 9876543210");
    expect(s).not.toMatch(/example|98765|9876543210/);
    expect(s).toContain("[email]");
    expect(s).toContain("[phone]");
  });

  it("keeps dates, UUIDs and amounts intact", () => {
    const s = "2026-12-09 order 3f2b8c1e-9a4d-4e2b-8f1a-0c2d3e4f5a6b paid 45000";
    expect(redactString(s)).toBe(s);
  });

  it("strips signed URL query strings, bearer tokens and JWTs", () => {
    const signed = "https://s3.example.com/bucket/a.jpg?X-Amz-Algorithm=AWS4&X-Amz-Signature=abcdef123456";
    expect(redactString(signed)).toBe(`https://s3.example.com/bucket/a.jpg?${REDACTED}`);
    expect(redactString("Authorization: Bearer sk_live_abcdefghijklmnop")).not.toContain("sk_live");
    expect(redactString("jwt eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjMifQ.c2lnbmF0dXJlX2hlcmU")).not.toContain("eyJ");
    expect(redactString("failed: password=hunter2&x=1")).not.toContain("hunter2");
  });

  it("redacts sensitive keys at any depth, including suffixed names", () => {
    const out = redact({
      password: "hunter2",
      nested: { token: TOKEN, cookie: "wz_admin=abc", Authorization: "Bearer x", bride_phone: "9876543210", owner_email: "a@b.co" },
      list: [{ email: "x@y.com", ok: 1 }],
      fine: "hello",
    }) as Record<string, Record<string, unknown> & unknown[] & string>;
    expect(out.password).toBe(REDACTED);
    expect(out.nested).toEqual({ token: REDACTED, cookie: REDACTED, Authorization: REDACTED, bride_phone: REDACTED, owner_email: REDACTED });
    expect(out.list[0]).toEqual({ email: REDACTED, ok: 1 });
    expect(out.fine).toBe("hello");
    expect(JSON.stringify(out)).not.toMatch(/hunter2|x@y\.com|a@b\.co|9876543210/);
  });

  it("never logs form bodies, buffers or functions; survives cycles", () => {
    const fd = new FormData();
    fd.set("password", "hunter2");
    const cyc: Record<string, unknown> = { a: 1 };
    cyc.self = cyc;
    const out = redact({ body: fd, buf: Buffer.from("secret"), fn: () => 1, cyc }) as Record<string, Record<string, unknown> & unknown[] & string>;
    expect(out.body).toBe("[form data]");
    expect(out.buf).toBe("[6 bytes]");
    expect("fn" in out).toBe(false);
    expect(out.cyc.self).toBe("[circular]");
  });

  it("truncates IPs", () => {
    expect(truncateIp("203.0.113.77")).toBe("203.0.113.0");
    expect(truncateIp("2001:db8:85a3:8d3:1319:8a2e:370:7348")).toBe("2001:db8:85a3::");
    expect(truncateIp("::ffff:10.1.2.3")).toBe("10.1.2.0");
    expect(truncateIp("garbage")).toBeNull();
  });

  it("diffs only changed fields and hides sensitive ones", () => {
    const d = diffRecords({ city: "Surat", phone: "9876543210", notes: "", n: 1 }, { city: "Rajkot", phone: "9000000000", notes: null, n: 1 });
    expect(d).toEqual({ city: ["Surat", "Rajkot"], phone: [REDACTED, REDACTED] });
  });

  it("a built row never contains tokens or emails anywhere", () => {
    const row = buildRow(
      "error",
      "form.save",
      {
        entity: { type: "inquiry_forms", id: "f1" },
        meta: { email: "a@b.co", note: `see /f/${TOKEN}`, url: `https://x.com/p/${TOKEN}` },
        error: new Error(`insert failed for a@b.co at /p/${TOKEN}`),
      },
      { route: `/f/${TOKEN}`, ip: "1.2.3.4", userAgent: "Mozilla", requestId: "r1" },
      new Date(),
    );
    const json = JSON.stringify(row);
    expect(json).not.toContain(TOKEN);
    expect(json).not.toContain("a@b.co");
    expect(row.ip).toBe("1.2.3.0");
  });
});

describe("diffRecords with jsonb values", () => {
  it("ignores key order (Postgres jsonb reorders keys)", () => {
    const before = { maps: { venue_url: "", venue_qr: true }, title: "A" };
    const after = { maps: { venue_qr: true, venue_url: "" }, title: "B" };
    expect(diffRecords(before, after)).toEqual({ title: ["A", "B"] });
  });
});
