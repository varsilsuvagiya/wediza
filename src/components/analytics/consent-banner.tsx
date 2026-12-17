"use client";
import { useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { applyConsent, clearGaCookies, CONSENT_CHANGE_EVENT, CONSENT_OPEN_EVENT, readConsent, writeConsent, type ConsentChoice } from "@/lib/analytics";

/** Reopened from the footer's "Cookie settings" even when a choice exists. */
let forcedOpen = false;

function subscribe(onChange: () => void) {
  const open = () => {
    forcedOpen = true;
    onChange();
  };
  window.addEventListener(CONSENT_OPEN_EVENT, open);
  window.addEventListener(CONSENT_CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener(CONSENT_OPEN_EVENT, open);
    window.removeEventListener(CONSENT_CHANGE_EVENT, onChange);
  };
}
const isOpen = () => forcedOpen || readConsent() === null;
const closedOnServer = () => false;

/** Cookie consent for GA4 (rendered only when GA is configured). Ads storage is never granted. */
export function ConsentBanner() {
  const t = useTranslations("consent");
  const open = useSyncExternalStore(subscribe, isOpen, closedOnServer);
  if (!open) return null;

  const choose = (choice: ConsentChoice) => {
    writeConsent(choice);
    applyConsent(choice);
    if (choice === "denied") clearGaCookies();
    forcedOpen = false;
    window.dispatchEvent(new Event(CONSENT_CHANGE_EVENT));
  };

  return (
    <section
      role="region"
      aria-label={t("label")}
      data-consent-banner
      className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-2xl rounded-2xl border border-hairline bg-ivory p-5 font-sans text-ink shadow-[0_20px_50px_-25px_rgba(60,30,20,0.45)] sm:inset-x-5 sm:bottom-5"
    >
      <p className="text-sm leading-relaxed">
        {t("text")}{" "}
        <Link href="/privacy" className="underline underline-offset-4 hover:text-kumkum">
          {t("learnMore")}
        </Link>
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => choose("granted")}
          className="inline-flex h-10 items-center rounded-full bg-kumkum px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-kumkum-deep"
        >
          {t("accept")}
        </button>
        <button
          type="button"
          onClick={() => choose("denied")}
          className="inline-flex h-10 items-center rounded-full border border-ink/15 bg-paper px-5 text-sm font-medium text-ink transition-colors hover:border-ink/30"
        >
          {t("decline")}
        </button>
      </div>
    </section>
  );
}

/** Footer link that reopens the banner. */
export function CookieSettingsButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(CONSENT_OPEN_EVENT))}
      className="text-sm text-muted-foreground transition-colors hover:text-ink"
    >
      {label}
    </button>
  );
}
