import { describe, expect, it } from "vitest";
import {
  buildDailyDigest,
  buildErrorSpike,
  buildInquirySubmitted,
  buildPaymentReceived,
  buildPreviewResponse,
  escapeHtml,
  type BuiltEmail,
} from "@/lib/email-templates";

const XSS = `<script>alert("x")</script>`;

const cases: [name: string, build: () => BuiltEmail][] = [
  ["inquiry_submitted", () => buildInquirySubmitted({ formId: "f1", customerName: XSS, couple: `${XSS} & Priya`, weddingDate: "2027-02-14", city: XSS })],
  ["preview_response (changes)", () => buildPreviewResponse({ kind: "changes_requested", weddingId: "w1", number: 2, name: XSS, section: XSS, message: `Line one\n${XSS}` })],
  ["preview_response (approved)", () => buildPreviewResponse({ kind: "approved", weddingId: "w1", number: 3, name: XSS, approvedAt: "16/12/2026, 10:00:00 am" })],
  ["payment_received", () => buildPaymentReceived({ amount: "₹12,500", purpose: XSS, weddingId: "w1" })],
  ["daily_digest", () => buildDailyDigest({ today: "2026-12-16", lines: ["Weddings this week:", `• ${XSS}: in 2 days`, ""] })],
  ["log_error_spike", () => buildErrorSpike({ errors: 42, threshold: 20, top: [{ event: XSS, n: 30 }] })],
];

describe("email templates", () => {
  it.each(cases)("%s returns subject, html and text", (_, build) => {
    const e = build();
    expect(e.subject.length).toBeGreaterThan(0);
    expect(e.text.length).toBeGreaterThan(0);
    expect(e.html).toMatch(/^<!DOCTYPE html>/);
    expect(e.html).toContain('src="cid:wediza-logo@wediza"');
    expect(e.html).toContain('alt="Wediza"');
  });

  it.each(cases)("%s escapes user input in html", (_, build) => {
    const { html } = build();
    expect(html).not.toContain("<script");
    expect(html).toContain("&lt;script&gt;");
  });

  it.each(cases)("%s uses no oklch colours", (_, build) => {
    expect(build().html).not.toContain("oklch(");
  });

  it.each(cases)("%s has an admin call to action", (_, build) => {
    expect(build().html).toMatch(/href="https?:\/\/[^"]+\/admin/);
  });

  it("keeps the existing plain-text content", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://example.test";
    expect(buildInquirySubmitted({ formId: "f1", customerName: "Asha", couple: "Raj & Asha", weddingDate: "2027-02-14", city: null })).toMatchObject({
      subject: "New wedding details: Raj & Asha",
      text: "Asha submitted their wedding details.\nWedding date: 2027-02-14\n\nReview: https://example.test/admin/inquiries/f1",
    });
    expect(buildPreviewResponse({ kind: "changes_requested", weddingId: "w1", number: 2, name: "Asha", section: "hero", message: "Bigger photo" })).toMatchObject({
      subject: "Changes requested (preview 2)",
      text: "From: Asha\nSection: hero\nBigger photo\n\nOpen: https://example.test/admin/projects/w1/previews",
    });
    expect(buildErrorSpike({ errors: 25, threshold: 20, top: [{ event: "db.fail", n: 25 }] }).text).toBe(
      "25 errors were logged in the last 15 minutes (threshold 20).\n\nTop events:\n• db.fail × 25\n\nLogs: https://example.test/admin/logs?level=error",
    );
    expect(buildDailyDigest({ today: "2026-12-16", lines: ["Weddings this week:", "• A: today", ""] }).text).toBe(
      "Weddings this week:\n• A: today\n\nDashboard: https://example.test/admin",
    );
    delete process.env.NEXT_PUBLIC_SITE_URL;
  });

  it("escapeHtml escapes all five characters", () => {
    expect(escapeHtml(`<a href="x">'&'</a>`)).toBe("&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;");
  });
});
