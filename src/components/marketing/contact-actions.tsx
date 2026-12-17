import { getTranslations } from "next-intl/server";
import { MessageCircle } from "lucide-react";
import { whatsappLink } from "@/lib/site";
import { ButtonLink, ExternalButton } from "./ui";

/** Primary CTA: WhatsApp when configured, otherwise the contact page. */
export async function PrimaryCta({ label, className, location = "page" }: { label?: string; className?: string; location?: string }) {
  const t = await getTranslations("common");
  const wa = whatsappLink(t("whatsappPrefill"));
  if (wa) {
    return (
      // WhatsApp links are reported as whatsapp_click automatically; only the location is tagged.
      <ExternalButton href={wa} className={className} track={{ params: { location } }}>
        <MessageCircle className="size-4" aria-hidden />
        {label ?? t("whatsapp")}
      </ExternalButton>
    );
  }
  return (
    <ButtonLink href="/contact" className={className} track={{ event: "cta_click", params: { location, target: "contact" } }}>
      {label ?? t("startInquiry")}
    </ButtonLink>
  );
}
