"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Flame,
  ListChecks,
  Calendar,
  BarChart3,
  Settings,
  type LucideIcon,
} from "lucide-react";
import { useAnySheetOpen } from "@/hooks/useSheetOverlay";

type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
};

const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Today", icon: Flame },
  { href: "/rules", label: "Rules", icon: ListChecks },
  { href: "/calendar", label: "Calendar", icon: Calendar },
  { href: "/insights", label: "Insights", icon: BarChart3 },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function BottomNav() {
  const pathname = usePathname();
  const sheetOpen = useAnySheetOpen();

  if (pathname.startsWith("/onboarding")) return null;

  // A bottom sheet is covering the screen — hide the nav so it can never
  // sit above (or intercept taps meant for) sheet actions like "Delete".
  if (sheetOpen) return null;

  return (
    <nav
      className="fixed bottom-0 left-1/2 z-50 w-full max-w-[480px] -translate-x-1/2 border-t border-border bg-surface/95 backdrop-blur-md"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="flex items-center justify-around px-1 py-2">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const isActive = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className="flex flex-1 flex-col items-center gap-1 rounded-lg py-1.5 transition-colors"
            >
              <Icon
                size={22}
                strokeWidth={isActive ? 2.4 : 2}
                className={isActive ? "text-accent-blue" : "text-muted"}
              />
              <span
                className={`text-[11px] font-medium ${
                  isActive ? "text-accent-blue" : "text-muted"
                }`}
              >
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
