import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { z } from "zod";
import { getAdmin } from "@/lib/auth";
import { createServiceClient } from "@/lib/db/service";
import { verify } from "@/lib/tokens";
import { formatPaise } from "@/lib/format";

export const metadata: Metadata = { title: "Receipt · Wediza", robots: { index: false, follow: false } };

export default function ReceiptPage(props: PageProps<"/print/receipt/[id]">) {
  return (
    <Suspense>
      <Receipt {...props} />
    </Suspense>
  );
}

/** Payment receipt (A5). Access: signed 5-minute token (PDF renderer) or admin session. */
async function Receipt({ params, searchParams }: PageProps<"/print/receipt/[id]">) {
  const { id } = await params;
  const t = (await searchParams).t;
  if (!z.string().uuid().safeParse(id).success) notFound();
  const tokenOk = typeof t === "string" && !!process.env.TOKEN_SECRET && verify(t, process.env.TOKEN_SECRET) === `receipt:${id}`;
  if (!tokenOk && !(await getAdmin())) notFound();

  const db = createServiceClient();
  const { data: p } = await db
    .from("payments")
    .select("id, receipt_no, purpose, amount_paise, refunded_paise, status, method, paid_at, note, order:orders(id, total_paise, wedding:weddings(code, groom_name, bride_name, wedding_date, customer:customers(full_name, phone, email)))")
    .eq("id", id)
    .maybeSingle();
  if (!p || !["captured", "partially_refunded", "refunded"].includes(p.status)) notFound();
  const order = p.order as unknown as { id: string; total_paise: number; wedding: { code: string; groom_name: string | null; bride_name: string | null; wedding_date: string | null; customer: { full_name: string; phone: string | null; email: string | null } } };
  const { data: all } = await db.from("payments").select("amount_paise, refunded_paise, status, paid_at").eq("order_id", order.id);
  const paidToDate = (all ?? []).filter((x) => ["captured", "partially_refunded", "refunded"].includes(x.status) && (x.paid_at ?? "") <= (p.paid_at ?? "")).reduce((s, x) => s + x.amount_paise - x.refunded_paise, 0);

  const business = { name: process.env.BUSINESS_NAME || "Wediza", address: process.env.BUSINESS_ADDRESS || "", gstin: process.env.BUSINESS_GSTIN || "" };
  const w = order.wedding;
  const date = p.paid_at ? new Date(p.paid_at).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" }) : "";
  const row = (k: string, v: string) => (
    <tr>
      <td style={{ padding: "2.2mm 0", color: "#6b6258" }}>{k}</td>
      <td style={{ padding: "2.2mm 0", textAlign: "right" }}>{v}</td>
    </tr>
  );

  return (
    <div style={{ fontFamily: "var(--wf-manrope, system-ui), system-ui, sans-serif", color: "#1c1714" }}>
      <style>{`@page { size: 148mm 210mm; margin: 0; } body { margin: 0; } @media screen { body { background: #e9e5de; } .r { margin: 8mm auto; box-shadow: 0 4mm 12mm rgba(0,0,0,.15); } }`}</style>
      <div className="r" style={{ width: "148mm", height: "210mm", boxSizing: "border-box", padding: "14mm 13mm", background: "#fff", fontSize: "3.3mm", position: "relative" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div>
            <p style={{ fontFamily: "var(--wf-cormorant), Georgia, serif", fontSize: "8mm", margin: 0 }}>{business.name}</p>
            {business.address && <p style={{ margin: "1mm 0 0", color: "#6b6258", whiteSpace: "pre-line" }}>{business.address}</p>}
            {business.gstin && <p style={{ margin: "1mm 0 0", color: "#6b6258" }}>GSTIN {business.gstin}</p>}
          </div>
          <div style={{ textAlign: "right" }}>
            <p style={{ margin: 0, fontSize: "4.2mm", fontWeight: 600, letterSpacing: "0.08em" }}>RECEIPT</p>
            <p style={{ margin: "1mm 0 0" }}>{p.receipt_no}</p>
            <p style={{ margin: "1mm 0 0", color: "#6b6258" }}>{date}</p>
          </div>
        </div>
        <div style={{ height: "0.3mm", background: "#b08d57", margin: "8mm 0" }} />
        <p style={{ margin: 0, color: "#6b6258" }}>Received with thanks from</p>
        <p style={{ margin: "1mm 0 0", fontSize: "4.6mm", fontWeight: 600 }}>{w.customer.full_name}</p>
        <p style={{ margin: "0.5mm 0 0", color: "#6b6258" }}>{[w.customer.phone, w.customer.email].filter(Boolean).join(" · ")}</p>
        <table style={{ width: "100%", borderCollapse: "collapse", marginTop: "8mm" }}>
          <tbody>
            {row("For", `Wedding invitation · ${[w.groom_name, w.bride_name].filter(Boolean).join(" & ") || w.code}`)}
            {row("Project", w.code)}
            {row("Payment", p.purpose === "advance" ? "Advance" : p.purpose === "balance" ? "Balance" : "Payment")}
            {row("Method", (p.method ?? "Razorpay").replace("_", " "))}
            {p.note ? row("Reference", p.note) : null}
            {p.refunded_paise ? row("Refunded", `− ${formatPaise(p.refunded_paise)}`) : null}
          </tbody>
        </table>
        <div style={{ marginTop: "6mm", padding: "5mm", background: "#f8f3ea", display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <span>Amount received</span>
          <span style={{ fontSize: "7mm", fontWeight: 600 }}>{formatPaise(p.amount_paise)}</span>
        </div>
        <table style={{ width: "100%", borderCollapse: "collapse", marginTop: "6mm" }}>
          <tbody>
            {row("Order total", formatPaise(order.total_paise))}
            {row("Paid to date", formatPaise(paidToDate))}
            {row("Balance", formatPaise(Math.max(0, order.total_paise - paidToDate)))}
          </tbody>
        </table>
        <p style={{ position: "absolute", bottom: "12mm", left: "13mm", right: "13mm", margin: 0, color: "#8a7f74", fontSize: "2.8mm" }}>
          Amounts in Indian Rupees, inclusive of applicable taxes. This is a computer-generated receipt and needs no signature.
        </p>
      </div>
    </div>
  );
}
