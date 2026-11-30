import { getTranslations } from "next-intl/server";
import { MessageCircle } from "lucide-react";
import { whatsappLink } from "@/lib/site";
import { ButtonLink, ExternalButton } from "./ui";

/** Primary CTA: WhatsApp when configured, otherwise the contact page. */
export async function PrimaryCta({ label, className }: { label?: string; className?: string }) {
  const t = await getTranslations("common");
  const wa = whatsappLink(t("whatsappPrefill"));
  if (wa) {
    return (
      <ExternalButton href={wa} className={className}>
        <MessageCircle className="size-4" aria-hidden />
        {label ?? t("whatsapp")}
      </ExternalButton>
    );
  }
  return (
    <ButtonLink href="/contact" className={className}>
      {label ?? t("startInquiry")}
    </ButtonLink>
  );
}
