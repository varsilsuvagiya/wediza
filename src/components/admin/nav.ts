import {
  Archive, CalendarDays, ShieldCheck, CreditCard, FileText, Inbox, LayoutDashboard, Package, Palette, PartyPopper, ScrollText, Settings, Truck, Users,
  type LucideIcon,
} from "lucide-react";

export type NavItem = { href: string; label: string; icon: LucideIcon; keywords?: string };
export type NavGroup = { label?: string; items: NavItem[] };

/** Studio navigation. One list feeds the sidebar, the breadcrumbs and the ⌘K palette. */
export const navGroups: NavGroup[] = [
  { items: [{ href: "/admin", label: "Overview", icon: LayoutDashboard, keywords: "dashboard home" }] },
  {
    label: "Work",
    items: [
      { href: "/admin/projects", label: "Projects", icon: FileText, keywords: "weddings orders" },
      { href: "/admin/inquiries", label: "Inquiries", icon: Inbox, keywords: "forms submissions details" },
      { href: "/admin/customers", label: "Customers", icon: Users, keywords: "clients people" },
      { href: "/admin/calendar", label: "Calendar", icon: CalendarDays, keywords: "dates schedule deadlines" },
    ],
  },
  {
    label: "Studio",
    items: [
      { href: "/admin/occasions", label: "Occasions", icon: PartyPopper, keywords: "wedding engagement baby shower events categories" },
      { href: "/admin/templates", label: "Templates", icon: Palette, keywords: "designs themes" },
      { href: "/admin/packages", label: "Packages", icon: Package, keywords: "pricing add-ons" },
      { href: "/admin/payments", label: "Payments", icon: CreditCard, keywords: "razorpay revenue refunds" },
      { href: "/admin/deliveries", label: "Deliveries", icon: Truck, keywords: "deliverables pdf publish" },
    ],
  },
  {
    label: "System",
    items: [
      { href: "/admin/security", label: "Security", icon: ShieldCheck, keywords: "block ip scraper protection allow" },
      { href: "/admin/retention", label: "Retention", icon: Archive, keywords: "media originals delete storage" },
      { href: "/admin/logs", label: "Logs", icon: ScrollText, keywords: "errors audit activity" },
      { href: "/admin/settings", label: "Settings", icon: Settings, keywords: "studio integrations password" },
    ],
  },
];

export const navItems = navGroups.flatMap((g) => g.items);

export function isActive(href: string, pathname: string) {
  return href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(href + "/");
}

const extraLabels: Record<string, string> = {
  new: "New",
  billing: "Billing",
  design: "Design",
  kankotri: "Kankotri",
  previews: "Previews",
  site: "Website",
};

/** Breadcrumb trail for a Studio path. Ids show as the section's singular ("Project", "Customer"). */
export function crumbsFor(pathname: string): { href: string; label: string }[] {
  const parts = pathname.split("/").filter(Boolean).slice(1); // drop "admin"
  const out: { href: string; label: string }[] = [];
  let href = "/admin";
  for (let i = 0; i < parts.length; i++) {
    const seg = parts[i];
    href += `/${seg}`;
    const item = navItems.find((n) => n.href === href);
    if (item) out.push({ href, label: item.label });
    else if (extraLabels[seg]) out.push({ href, label: extraLabels[seg] });
    else {
      const parent = out[out.length - 1]?.label ?? "Item";
      const singular = parent.endsWith("ies") ? parent.slice(0, -3) + "y" : parent.replace(/s$/, "");
      out.push({ href, label: singular });
    }
  }
  return out.length ? out : [{ href: "/admin", label: "Overview" }];
}
