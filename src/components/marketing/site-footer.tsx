import { CopyrightYear } from "./copyright-year";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { site } from "@/lib/site";
import { analyticsConfig } from "@/lib/analytics-config";
import { CookieSettingsButton } from "@/components/analytics/consent-banner";
import { Container } from "./ui";
import { Logo } from "./logo";

export async function SiteFooter() {
  const t = await getTranslations("footer");
  const nav = await getTranslations("nav");
  const cols = [
    {
      title: t("services"),
      links: [
        { href: "/websites", label: nav("websites") },
        { href: "/kankotri", label: nav("kankotri") },
        { href: "/animated", label: nav("animated") },
        { href: "/designs", label: nav("designs") },
        { href: "/pricing", label: nav("pricing") },
      ],
    },
    {
      title: t("studio"),
      links: [
        { href: "/about", label: nav("about") },
        { href: "/how-it-works", label: nav("howItWorks") },
        { href: "/faq", label: nav("faq") },
        { href: "/contact", label: nav("contact") },
      ],
    },
    {
      title: t("legal"),
      links: [
        { href: "/privacy", label: t("privacy") },
        { href: "/terms", label: t("terms") },
        { href: "/refund-policy", label: t("refund") },
      ],
    },
  ];

  return (
    <footer className="border-t border-hairline py-16">
      <Container>
        <div className="grid gap-12 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">{t("tagline")}</p>
            {site.email && (
              <a href={`mailto:${site.email}`} className="mt-4 inline-block text-sm text-ink underline-offset-4 hover:underline">
                {site.email}
              </a>
            )}
          </div>
          {cols.map((col) => (
            <div key={col.title}>
              <p className="text-sm font-medium text-ink">{col.title}</p>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-sm text-muted-foreground transition-colors hover:text-ink">
                      {l.label}
                    </Link>
                  </li>
                ))}
                {col.title === t("legal") && analyticsConfig.gaId && (
                  <li>
                    <CookieSettingsButton label={t("cookieSettings")} />
                  </li>
                )}
              </ul>
            </div>
          ))}
        </div>
        <div className="rule-gold mt-14" />
        <p className="mt-6 text-xs text-muted-foreground">
          © <CopyrightYear /> {site.name}. {t("rights")}
        </p>
      </Container>
    </footer>
  );
}
