export type NavItem = {
  href: string;
  label: string;
};

export const primaryNav: NavItem[] = [
  { href: "/about", label: "About" },
  { href: "/experience", label: "Experience" },
  { href: "/work", label: "Work" },
  { href: "/services", label: "Services" },
  { href: "/security", label: "Security" },
  { href: "/engineering", label: "Engineering" },
  { href: "/articles", label: "Writing" },
];

export const contactNav: NavItem = { href: "/contact", label: "Contact" };

export function isNavActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}
