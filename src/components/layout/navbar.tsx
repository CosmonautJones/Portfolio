"use client";

import { useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { NAV_LINKS, SITE_CONFIG } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { UserMenu } from "@/components/auth/user-menu";
import { BrandMark } from "@/components/layout/brand-mark";
import { MobileNav } from "@/components/layout/mobile-nav";
import { XPBar } from "@/components/progression/xp-bar";
import { AchievementPanel } from "@/components/progression/achievement-panel";
import { useVisitor } from "@/hooks/use-visitor";
import { Moon, Sun } from "lucide-react";
import { TerminalToggle } from "@/components/terminal/terminal-toggle";
import { ColorSchemePicker } from "@/components/layout/color-scheme-picker";

interface NavbarProps {
  isAdmin?: boolean;
}

export function Navbar({ isAdmin = false }: NavbarProps) {
  const { theme, setTheme } = useTheme();
  const { awardXP, unlockAchievement } = useVisitor();
  const themeTracked = useRef(false);
  const pathname = usePathname();

  function handleToggleTheme() {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    if (!themeTracked.current) {
      themeTracked.current = true;
      awardXP("toggle_theme");
    }
    // "Night Owl" — switching into dark mode.
    if (nextTheme === "dark") {
      unlockAchievement("night_owl");
    }
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/85 backdrop-blur-md">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:p-4 focus:bg-background focus:text-foreground"
      >
        Skip to content
      </a>
      <div className="container mx-auto flex h-16 items-center justify-between px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-foreground transition-opacity hover:opacity-80"
        >
          <BrandMark />
          <span className="font-display text-[0.95rem] font-extrabold uppercase tracking-[0.04em]" style={{ fontStretch: "112%" }}>{SITE_CONFIG.name}</span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.filter((link) => link.href !== "/").map((link) => {
            // Home is filtered out above (the logo links home), so a prefix match is safe.
            const isActive = pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "relative inline-flex min-h-10 items-center px-4 font-display text-[0.8125rem] font-semibold uppercase tracking-[0.14em] transition-colors duration-200 after:absolute after:inset-x-4 after:bottom-1 after:h-[2px] after:origin-left after:bg-[var(--neon-blue)] after:transition-transform after:duration-300",
                  isActive
                    ? "text-foreground after:scale-x-100"
                    : "text-muted-foreground after:scale-x-0 hover:text-foreground hover:after:scale-x-100"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1">
          <XPBar />
          <AchievementPanel />
          <div className="hidden items-center gap-1 sm:flex"><TerminalToggle /><ColorSchemePicker /></div>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground transition-colors hover:text-foreground"
            onClick={handleToggleTheme}
          >
            <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            <span className="sr-only">Toggle theme</span>
          </Button>
          <UserMenu isAdmin={isAdmin} />
          <div className="lg:hidden">
            <MobileNav />
          </div>
        </div>
      </div>
    </header>
  );
}
