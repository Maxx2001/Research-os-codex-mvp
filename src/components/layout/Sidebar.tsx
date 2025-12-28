"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "../ui/cn";
import { BookMarked, Home, Search, Settings, Sparkles, BookOpenText } from "lucide-react";

const links = [
  { href: "/", label: "Home", icon: Home },
  { href: "/bookmarks", label: "Bookmarks", icon: BookMarked },
  { href: "/prompts", label: "Prompts", icon: Sparkles },
  { href: "/search", label: "Search", icon: Search },
  { href: "/settings", label: "Settings", icon: Settings }
];

export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="hidden w-64 flex-shrink-0 border-r bg-secondary/30 px-4 py-6 md:block">
      <div className="flex items-center gap-2 px-2 pb-6">
        <BookOpenText className="h-6 w-6" />
        <div>
          <p className="text-sm text-muted-foreground">Research Portal</p>
          <p className="text-lg font-semibold">Applied AI</p>
        </div>
      </div>
      <nav className="space-y-1">
        {links.map((link) => {
          const active = pathname === link.href;
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-foreground hover:bg-accent",
                active && "bg-primary text-primary-foreground hover:bg-primary"
              )}
            >
              <Icon className="h-4 w-4" />
              {link.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
