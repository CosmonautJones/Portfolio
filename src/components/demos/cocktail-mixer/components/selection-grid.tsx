"use client";

import type { CSSProperties, PointerEvent } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { Check, LockKeyhole } from "lucide-react";
import type { Cocktail } from "../types";
import { COCKTAILS, GLASS_LABELS, THE_COSMONAUT, measureOunces } from "../data";
import { MiniGlass } from "../svg/mini-glass";

const EASE = [0.16, 1, 0.3, 1] as const;

const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
};

function useTilt(strength = 9) {
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const rotateX = useSpring(rx, { stiffness: 220, damping: 18 });
  const rotateY = useSpring(ry, { stiffness: 220, damping: 18 });

  function onPointerMove(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    ry.set(px * strength);
    rx.set(-py * strength);
  }

  function onPointerLeave() {
    rx.set(0);
    ry.set(0);
  }

  return { rotateX, rotateY, onPointerMove, onPointerLeave };
}

function IngredientStrip({ cocktail }: { cocktail: Cocktail }) {
  return (
    <div className="flex h-1 w-full gap-px overflow-hidden rounded-[1px]" aria-hidden="true">
      {cocktail.ingredients.map((ing) => (
        <span
          key={ing.name}
          className="h-full"
          style={{ flexGrow: Math.max(measureOunces(ing.amount), 0.35), backgroundColor: ing.color }}
        />
      ))}
    </div>
  );
}

function MixedStamp() {
  return (
    <motion.span
      className="absolute right-3 top-3 z-10 flex -rotate-6 items-center gap-1 rounded-[2px] border border-[#5cf0a6]/80 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#5cf0a6] shadow-[0_0_12px_rgba(92,240,166,0.35)]"
      initial={{ opacity: 0, scale: 1.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: "spring", stiffness: 420, damping: 18, delay: 0.25 }}
    >
      <Check className="size-3" aria-hidden="true" />
      Mixed
    </motion.span>
  );
}

function DrinkCard({
  cocktail,
  index,
  isMade,
  onSelect,
}: {
  cocktail: Cocktail;
  index: number;
  isMade: boolean;
  onSelect: (c: Cocktail) => void;
}) {
  const tilt = useTilt();

  return (
    <motion.div variants={itemVariants} style={{ perspective: 900 }}>
      <motion.button
        type="button"
        onClick={() => onSelect(cocktail)}
        onPointerMove={tilt.onPointerMove}
        onPointerLeave={tilt.onPointerLeave}
        whileHover={{ y: -4 }}
        whileTap={{ scale: 0.98 }}
        transition={{ duration: 0.35, ease: EASE }}
        style={
          {
            rotateX: tilt.rotateX,
            rotateY: tilt.rotateY,
            "--drink": cocktail.color,
          } as CSSProperties
        }
        className="mixer-card group relative flex h-full w-full cursor-pointer flex-col overflow-hidden rounded-lg border border-white/10 bg-[#0c1118]/95 p-4 text-left outline-none transition-[border-color,box-shadow] duration-300 hover:[border-color:color-mix(in_srgb,var(--drink),transparent_35%)] hover:[box-shadow:0_24px_60px_-28px_var(--drink)] focus-visible:[border-color:var(--drink)] focus-visible:[box-shadow:0_0_0_2px_var(--drink)] sm:p-5"
      >
        <span
          className="mixer-sheen pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/[0.07] to-transparent"
          aria-hidden="true"
        />
        {isMade && <MixedStamp />}

        <span className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#8b93a1] sm:tracking-[0.22em]">
          <span>No. {String(index + 1).padStart(2, "0")}</span>
          {!isMade && <span>{cocktail.method}</span>}
        </span>

        <span className="relative my-3 flex h-36 items-end justify-center sm:h-48">
          <span
            className="absolute inset-x-6 bottom-2 h-1/2 rounded-full opacity-25 blur-2xl transition-opacity duration-500 group-hover:opacity-60"
            style={{ backgroundColor: cocktail.color }}
            aria-hidden="true"
          />
          <MiniGlass
            cocktail={cocktail}
            className="relative h-full w-auto drop-shadow-[0_10px_18px_rgba(0,0,0,0.55)] transition-transform duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-1.5 group-hover:scale-[1.04]"
          />
        </span>

        <span className="font-display text-lg font-semibold uppercase leading-tight tracking-[0.04em] text-[#f3f1ea] sm:text-xl">
          {cocktail.name}
        </span>
        <span className="mt-1 line-clamp-2 min-h-[2.5rem] text-xs leading-5 text-[#8b93a1]">
          {cocktail.tagline}
        </span>
        <span className="mt-3 flex items-center justify-between gap-3">
          <IngredientStrip cocktail={cocktail} />
          <span className="hidden shrink-0 font-mono text-[10px] uppercase tracking-[0.18em] text-white/35 sm:inline">
            {GLASS_LABELS[cocktail.glass]}
          </span>
        </span>
      </motion.button>
    </motion.div>
  );
}

function ClassifiedBanner({ houseMixed }: { houseMixed: number }) {
  const remaining = COCKTAILS.length - houseMixed;
  return (
    <motion.div
      variants={itemVariants}
      className="mixer-static relative col-span-full flex flex-col items-center gap-5 overflow-hidden rounded-lg border border-dashed border-white/15 bg-[#0b0e14]/70 p-5 sm:flex-row sm:gap-8 sm:p-6"
    >
      <div className="relative flex h-28 w-24 shrink-0 items-end justify-center">
        <MiniGlass
          cocktail={THE_COSMONAUT}
          className="h-full w-auto [filter:brightness(0)_drop-shadow(0_0_1px_rgba(232,246,255,0.55))_drop-shadow(0_0_14px_rgba(139,92,246,0.35))]"
        />
      </div>
      <div className="flex-1 text-center sm:text-left">
        <p className="flex items-center justify-center gap-2 font-mono text-[11px] uppercase tracking-[0.28em] text-[#ff5468] sm:justify-start">
          <LockKeyhole className="size-3.5" aria-hidden="true" />
          Classified
          <span className="text-white/25">{"//"}</span>
          <span className="text-[#8b93a1]">Clearance {houseMixed}/6</span>
        </p>
        <p className="mt-2 font-display text-xl uppercase tracking-[0.06em] text-[#f3f1ea]">
          Off-menu recipe
        </p>
        <p className="mt-1 text-sm leading-6 text-[#8b93a1]">
          Mix all six house drinks to unlock Travis&apos;s secret recipe, The Cosmonaut.
          {remaining > 0 && remaining < 6 ? ` ${remaining} to go.` : ""}
        </p>
      </div>
    </motion.div>
  );
}

function CosmonautBanner({
  cocktail,
  isMade,
  onSelect,
}: {
  cocktail: Cocktail;
  isMade: boolean;
  onSelect: (c: Cocktail) => void;
}) {
  const tilt = useTilt(5);
  return (
    <motion.div variants={itemVariants} className="col-span-full" style={{ perspective: 1200 }}>
      <motion.button
        type="button"
        onClick={() => onSelect(cocktail)}
        onPointerMove={tilt.onPointerMove}
        onPointerLeave={tilt.onPointerLeave}
        whileHover={{ y: -4 }}
        whileTap={{ scale: 0.99 }}
        transition={{ duration: 0.35, ease: EASE }}
        style={{ rotateX: tilt.rotateX, rotateY: tilt.rotateY }}
        className="mixer-card mixer-nebula group relative flex w-full cursor-pointer flex-col items-center gap-5 overflow-hidden rounded-lg border border-[#a78bfa]/50 p-5 text-left shadow-[0_0_0_1px_rgba(167,139,250,0.15),0_30px_80px_-30px_rgba(139,92,246,0.8)] outline-none focus-visible:[box-shadow:0_0_0_2px_#a78bfa] sm:flex-row sm:gap-8 sm:p-6"
      >
        <span className="mixer-nebula-layer pointer-events-none" aria-hidden="true" />
        <span className="mixer-stars-mask pointer-events-none absolute inset-0 opacity-80" aria-hidden="true">
          <span className="mixer-stars" />
        </span>
        <span
          className="mixer-sheen pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/10 to-transparent"
          aria-hidden="true"
        />
        {isMade && <MixedStamp />}
        <span className="relative flex h-36 w-32 shrink-0 items-end justify-center">
          <span className="absolute inset-x-2 bottom-3 h-1/2 rounded-full bg-[#c026d3] opacity-40 blur-2xl" aria-hidden="true" />
          <MiniGlass
            cocktail={cocktail}
            className="relative h-full w-auto transition-transform duration-500 group-hover:-translate-y-1.5 group-hover:scale-105"
          />
        </span>
        <span className="relative flex-1 text-center sm:text-left">
          <span className="block font-mono text-[11px] uppercase tracking-[0.3em] text-[#f0abfc]">
            Secret recipe <span className="text-white/30">{"//"}</span> Declassified
          </span>
          <span className="mt-2 block font-display text-3xl font-semibold uppercase tracking-[0.05em] text-white [text-shadow:0_0_18px_rgba(232,121,249,0.6)]">
            {cocktail.name}
          </span>
          <span className="mt-1 block text-sm leading-6 text-white/70">{cocktail.tagline}</span>
          <span className="mt-4 inline-flex w-56 max-w-full">
            <IngredientStrip cocktail={cocktail} />
          </span>
        </span>
      </motion.button>
    </motion.div>
  );
}

export function SelectionGrid({
  cocktails,
  madeCocktails,
  houseMixed,
  onSelect,
}: {
  cocktails: Cocktail[];
  madeCocktails: Set<string>;
  houseMixed: number;
  onSelect: (c: Cocktail) => void;
}) {
  const house = cocktails.filter((c) => !c.isSecret);
  const secret = cocktails.find((c) => c.isSecret);

  return (
    <motion.div
      className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3"
      initial="hidden"
      animate="visible"
      exit={{ opacity: 0, y: -12, transition: { duration: 0.24 } }}
      variants={{ visible: { transition: { staggerChildren: 0.07 } } }}
    >
      {house.map((cocktail, i) => (
        <DrinkCard
          key={cocktail.name}
          cocktail={cocktail}
          index={i}
          isMade={madeCocktails.has(cocktail.name)}
          onSelect={onSelect}
        />
      ))}
      {secret ? (
        <CosmonautBanner
          cocktail={secret}
          isMade={madeCocktails.has(secret.name)}
          onSelect={onSelect}
        />
      ) : (
        <ClassifiedBanner houseMixed={houseMixed} />
      )}
    </motion.div>
  );
}
