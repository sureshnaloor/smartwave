"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/admin/digital-access", label: "All registrations" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/registrations", label: "Free registrations" },
];

export function AdminSectionNav() {
  const pathname = usePathname();
  return (
    <nav className="flex flex-wrap gap-2">
      {links.map((link) => {
        const active = pathname === link.href;
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              active
                ? "bg-primary text-primary-foreground"
                : "border border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-[#121a2b] dark:text-slate-200"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
