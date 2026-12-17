import { getTranslations } from "next-intl/server";
import { cn } from "@/lib/utils";
import { ButtonLink, CheckList } from "./ui";

type Pkg = { name: string; price: string; desc: string; features: string[]; featured?: boolean };

/**
 * Package cards. Copy lives in messages/*.json for now so it can be translated;
 * Phase 11 wires prices to the `packages` table managed from the admin dashboard.
 */
export async function PricingCards({ className }: { className?: string }) {
  const t = await getTranslations("pricing");
  const packages = t.raw("packages") as Pkg[];
  return (
    <div className={cn("grid gap-5 md:grid-cols-2 lg:grid-cols-4", className)}>
      {packages.map((p) => (
        <div
          key={p.name}
          className={cn(
            "relative flex flex-col rounded-3xl border p-7",
            p.featured ? "border-kumkum/40 bg-ivory shadow-[0_24px_50px_-30px_var(--kumkum)]" : "border-hairline bg-paper",
          )}
        >
          {p.featured && (
            <span className="absolute -top-3 left-7 rounded-full bg-kumkum px-3 py-1 text-xs font-medium text-primary-foreground">
              {t("popular")}
            </span>
          )}
          <h3 className="text-lg font-medium text-ink">{p.name}</h3>
          <p className="mt-1 text-sm text-muted-foreground">{p.desc}</p>
          <p className={cn("font-display mt-6 leading-none text-ink", /\d/.test(p.price) ? "text-[2.6rem]" : "text-[1.9rem]")}>{p.price}</p>
          <CheckList items={p.features} className="mt-7 flex-1 [&_li]:text-[0.9rem]" />
          <ButtonLink
            href="/contact"
            variant={p.featured ? "primary" : "secondary"}
            className="mt-8 w-full"
            track={{ event: "pricing_view_plan", params: { plan: p.name, location: "pricing_cards" } }}
          >
            {t("choose")}
          </ButtonLink>
        </div>
      ))}
    </div>
  );
}
