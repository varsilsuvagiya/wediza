import { Suspense } from "react";
import { LoadingLabel, Skeleton, SkeletonField, SkeletonText } from "@/components/ui/skeleton";
import { log } from "@/lib/log";
import { connection } from "next/server";
import { loadFormByToken } from "@/features/inquiries/public";
import { formLocales, type FormLocale } from "@/features/inquiries/form-schema";
import { uiStrings } from "@/features/inquiries/ui-strings";
import { signedUrls } from "@/lib/storage";
import { InquiryForm } from "./inquiry-form";
import { BrandLockup } from "@/components/brand/lotus-mark";

export default function FormPage(props: PageProps<"/f/[token]">) {
  return (
    <Suspense fallback={<Shell><FormSkeleton /></Shell>}>
      <FormLoader {...props} />
    </Suspense>
  );
}

async function FormLoader({ params, searchParams }: PageProps<"/f/[token]">) {
  // Request-time only: direct DB reads give Next.js no dynamic signal (unlike fetch).
  await connection();
  const { token } = await params;
  const sp = await searchParams;
  const form = await loadFormByToken(token, { markOpened: true });
  log.info("inquiry_form.open", { entity: { type: "inquiry_forms", id: "id" in form ? String(form.id) : null }, meta: { state: form.state } });
  const requested = typeof sp.lang === "string" && (formLocales as readonly string[]).includes(sp.lang) ? (sp.lang as FormLocale) : null;

  if (form.state === "invalid" || form.state === "expired") {
    const t = uiStrings(requested ?? "en");
    return (
      <Shell>
        <Message title={form.state === "invalid" ? t.invalidTitle : t.expiredTitle} body={form.state === "invalid" ? t.invalidBody : t.expiredBody} />
      </Shell>
    );
  }

  const locale = requested ?? form.language;
  const t = uiStrings(locale);
  if (form.state === "submitted") {
    return (
      <Shell lang={locale}>
        <Message title={t.doneTitle} body={t.doneBody} />
      </Shell>
    );
  }

  const urls = await signedUrls("customer-private", form.uploads.map((u) => u.path), 3600);
  const uploads = form.uploads.map((u) => ({ id: u.id, field: u.field_key ?? "", url: urls.get(u.path) ?? null }));

  return (
    <Shell lang={locale}>
      <InquiryForm token={token} locale={locale} schema={form.schema} initialData={form.data} initialUploads={uploads} customerName={form.customerName} />
    </Shell>
  );
}

function Shell({ children, lang }: { children: React.ReactNode; lang?: string }) {
  return (
    <div lang={lang} className="mx-auto max-w-2xl px-4 py-8 sm:py-14">
      <p className="text-center text-2xl"><BrandLockup /></p>
      <div className="mt-8">{children}</div>
    </div>
  );
}

function Message({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-3xl border border-hairline bg-paper p-10 text-center">
      <h1 className="font-display text-4xl">{title}</h1>
      <p className="mx-auto mt-3 max-w-md leading-relaxed text-muted-foreground">{body}</p>
    </div>
  );
}

/** Same outline as InquiryForm: heading, greeting, language pills, then fieldset cards. */
function FormSkeleton() {
  return (
    <div aria-hidden>
      <LoadingLabel />
      <div className="flex flex-col items-center">
        <Skeleton className="h-9 w-64 rounded-lg" />
        <SkeletonText width="w-40" className="mt-2" />
        <SkeletonText width="w-80 max-w-full" className="mt-3" />
        <div className="mt-4 flex gap-2"><Skeleton className="h-7 w-16 rounded-full" /><Skeleton className="h-7 w-16 rounded-full" /><Skeleton className="h-7 w-16 rounded-full" /></div>
      </div>
      {[5, 4].map((n, i) => (
        <div key={i} className="mt-8 space-y-5 rounded-3xl border border-ink/10 p-5 sm:p-7">
          <SkeletonText size="lg" width="w-48" />
          {Array.from({ length: n }).map((_, j) => <SkeletonField key={j} />)}
        </div>
      ))}
    </div>
  );
}
