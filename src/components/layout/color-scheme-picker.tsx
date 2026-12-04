"use client";

import { Palette, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useColorScheme, type ColorScheme } from "@/hooks/use-color-scheme";
import { cn } from "@/lib/utils";

/** Each scheme picks which neon lamp marks live state across the site. */
const SCHEME_CONFIG: Record<ColorScheme, { label: string; swatch: string }> = {
  midnight: { label: "Green lamp", swatch: "#5cf0a6" },
  ocean: { label: "Blue lamp", swatch: "#4cc9ff" },
  ember: { label: "Red lamp", swatch: "#ff5468" },
  // Kept as "emerald" for saved preferences; it now selects the amber lamp.
  emerald: { label: "Amber lamp", swatch: "#ffc24c" },
};

export function ColorSchemePicker() {
  const { scheme, setScheme, schemes } = useColorScheme();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-muted-foreground transition-colors hover:text-foreground"
          aria-label="Change color scheme"
        >
          <Palette className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44 p-2">
        <p className="mb-2 px-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          Color Scheme
        </p>
        {schemes.map((s) => {
          const config = SCHEME_CONFIG[s];
          const isActive = scheme === s;
          return (
            <button
              key={s}
              onClick={() => setScheme(s)}
              className={cn(
                "flex w-full items-center gap-3 px-2 py-1.5 text-sm transition-colors",
                isActive
                  ? "bg-secondary text-foreground"
                  : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
              )}
            >
              <span className="h-1 w-5 shrink-0" style={{ background: config.swatch }} aria-hidden="true" />
              <span className="flex-1 text-left">{config.label}</span>
              {isActive && <Check className="h-3 w-3 shrink-0" />}
            </button>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
