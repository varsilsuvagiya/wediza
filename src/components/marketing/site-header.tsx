"use client";
import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Menu, X } from "lucide-react";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { locales, type Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";
import { track } from "@/lib/analytics";
import { Logo } from "./logo";

const localeLabels: Record<Locale, string> = { en: "English", gu: "ગુજરાતી", hi: "हिंदी" };

type NavKey = "designs" | "invitations" | "howItWorks" | "pricing" | "about" | "faq" | "contact";
const links: { href: string; key: NavKey }[] = [
  { href: "/designs", key: "designs" },
  { href: "/invitations", key: "invitations" },
  { href: "/how-it-works", key: "howItWorks" },
  { href: "/pricing", key: "pricing" },
  { href: "/about", key: "about" },
];
const mobileLinks: { href: string; key: NavKey }[] = [
  ...links,
  { href: "/faq", key: "faq" },
  { href: "/contact", key: "contact" },
];

export function SiteHeader() {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 transition-[background-color,border-color] duration-300",
        scrolled || open ? "border-b border-hairline bg-ivory/90 backdrop-blur-md" : "border-b border-transparent",
      )}
    >
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-5 sm:px-8">
        <Logo />
        <nav className="hidden items-center gap-7 lg:flex" aria-label="Main">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={cn(
                "text-[0.92rem] transition-colors hover:text-ink",
                pathname.startsWith(l.href) ? "text-ink" : "text-ink/65",
              )}
            >
              {t(l.key)}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-4 lg:flex">
          <LocaleSwitcher />
          <Link
            href="/contact"
            data-track="cta_click"
            data-track-location="header"
            data-track-target="contact"
            className="inline-flex h-10 items-center rounded-full bg-ink px-5 text-[0.88rem] font-medium text-ivory transition-colors hover:bg-kumkum-deep"
          >
            {t("cta")}
          </Link>
        </div>
        <button
          type="button"
          className="-mr-2 grid size-10 place-items-center lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? t("close") : t("menu")}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {open && (
        <div id="mobile-nav" className="h-[calc(100dvh-4rem)] overflow-y-auto border-t border-hairline bg-ivory lg:hidden">
          <nav className="flex flex-col px-5 py-6" aria-label="Mobile">
            {mobileLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="font-display border-b border-hairline py-4 text-2xl text-ink"
              >
                {t(l.key)}
              </Link>
            ))}
            <div className="mt-8">
              <LocaleSwitcher onChange={() => setOpen(false)} />
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

function LocaleSwitcher({ onChange }: { onChange?: () => void }) {
  const t = useTranslations("nav");
  const locale = useLocale() as Locale;
  const router = useRouter();
  const pathname = usePathname();
  return (
    <div className="flex w-fit items-center gap-1 rounded-full border border-hairline p-1" role="group" aria-label={t("language")}>
      {locales.map((l) => (
        <button
          key={l}
          type="button"
          lang={l}
          aria-pressed={l === locale}
          onClick={() => {
            if (l !== locale) track("language_switch", { to: l });
            router.replace(pathname, { locale: l });
            onChange?.();
          }}
          className={cn(
            "rounded-full px-2.5 py-1 text-[0.78rem] transition-colors",
            l === locale ? "bg-ink text-ivory" : "text-ink/60 hover:text-ink",
          )}
        >
          {localeLabels[l]}
        </button>
      ))}
    </div>
  );
}
