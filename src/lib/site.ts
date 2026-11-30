/** Public site configuration. Only NEXT_PUBLIC_* values here — this file is used in client components. */
export const site = {
  name: "Wediza",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || null, // digits incl. country code, e.g. 919800000000
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || null,
};

export function whatsappLink(message: string): string | null {
  if (!site.whatsapp) return null;
  return `https://wa.me/${site.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
}
