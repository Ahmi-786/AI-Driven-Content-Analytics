"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { Brand } from "@/components/Brand";
import { NAV_PRIMARY, NAV_STUDIO, NAV_FOOTER, type NavItem } from "@/components/dashboard/nav";

function isActive(pathname: string, href: string) {
  if (href === "/dashboard") return pathname === "/dashboard";
  return pathname === href || pathname.startsWith(href + "/");
}

function NavLink({ item, active }: { item: NavItem; active: boolean }) {
  const { Icon } = item;
  return (
    <Link
      href={item.href}
      className={cn(
        "group relative flex items-center gap-3 rounded-xl px-3 py-2 text-[14px] font-medium transition-colors",
        active ? "bg-accent-soft text-accent" : "text-muted hover:bg-raised/60 hover:text-ink"
      )}
    >
      {active && (
        <span className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-full bg-accent" />
      )}
      <Icon size={18} className={cn(active ? "text-accent" : "text-faint group-hover:text-ink")} />
      {item.label}
    </Link>
  );
}

function Group({ label, items, pathname }: { label?: string; items: NavItem[]; pathname: string }) {
  return (
    <div>
      {label && (
        <p className="num mb-1.5 px-3 text-[10px] uppercase tracking-[0.18em] text-faint">{label}</p>
      )}
      <div className="space-y-0.5">
        {items.map((item) => (
          <NavLink key={item.href} item={item} active={isActive(pathname, item.href)} />
        ))}
      </div>
    </div>
  );
}

export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="hidden w-60 shrink-0 flex-col border-r border-line bg-surface/40 lg:flex">
      <div className="flex h-16 items-center px-5">
        <Brand size="md" />
      </div>
      <nav className="flex flex-1 flex-col gap-5 overflow-y-auto px-3 py-4">
        <Group items={NAV_PRIMARY} pathname={pathname} />
        <Group label="Studio" items={NAV_STUDIO} pathname={pathname} />
        <div className="mt-auto">
          <Group items={NAV_FOOTER} pathname={pathname} />
        </div>
      </nav>
    </aside>
  );
}

/* Compact horizontal nav for small screens. */
export function MobileNav() {
  const pathname = usePathname();
  const items = [...NAV_PRIMARY, ...NAV_STUDIO, ...NAV_FOOTER];
  return (
    <nav className="flex gap-1 overflow-x-auto border-b border-line bg-surface/60 px-3 py-2 lg:hidden">
      {items.map(({ href, label, Icon }) => {
        const active = isActive(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-[13px] font-medium transition-colors",
              active ? "bg-accent-soft text-accent" : "text-muted hover:text-ink"
            )}
          >
            <Icon size={16} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
