import type { Role } from "@prisma/client";

export type NavItem = {
  href: string;
  label: string;
  ownerOnly?: boolean;
};

export const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Dashboard" },
  { href: "/programs", label: "Programs" },
  { href: "/scholarships", label: "Scholarships" },
  { href: "/deadlines", label: "Deadlines" },
  { href: "/tasks/board", label: "Tasks" },
  { href: "/applications", label: "Applications" },
  { href: "/prep", label: "Prep" },
  { href: "/settings", label: "Settings", ownerOnly: true },
];

export function navItemsForRole(role: Role): NavItem[] {
  return NAV_ITEMS.filter((item) => !item.ownerOnly || role === "OWNER");
}

export function isActivePath(pathname: string, href: string): boolean {
  if (href === "/") {
    return pathname === "/";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}
