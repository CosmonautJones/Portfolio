"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, Check, RotateCcw } from "lucide-react";
import type { Cocktail } from "../types";
import { GLASS_CONFIGS, GLASS_LABELS, METHOD_STEPS, measureOunces } from "../data";
import { GlassScene } from "../glass-scene";
import type { PourSnapshot } from "../pour-timeline";

const EASE = [0.16, 1, 0.3, 1] as const;

const INITIAL_SNAPSHOT: PourSnapshot = {
  pouredCount: 0,
  activePour: null,
  phase: "prep",
  allDone: false,
};

type StepState = "pending" | "active" | "done";

const BUTTON =
  "inline-flex items-center gap-2 whitespace-nowrap rounded-md border border-white/15 px-3 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.1em] sm:px-3.5 sm:tracking-[0.18em] text-[#c9ced8] transition-colors duration-200 hover:border-[#4cc9ff]/70 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4cc9ff]";

function statusLine(cocktail: Cocktail, snapshot: PourSnapshot): string {
  switch (snapshot.phase) {
    case "prep":
      return GLASS_CONFIGS[cocktail.glass].hasIce ? "Icing the glass" : "Chilling the glass";
    case "pour": {
      if (snapshot.activePour === null) return "Next bottle";
      const ing = cocktail.ingredients[snapshot.activePour];
      return `Pouring ${ing.amount} ${ing.name}`;
    }
    case "mix":
      return cocktail.method === "shaken"
        ? "Shaking hard"
        : cocktail.method === "stirred"
          ? "Stirring"
          : "Letting it settle";
    case "strain":
      return "Straining into the glass";
    case "garnish":
      return `Garnish: ${cocktail.garnish}`;
    case "done":
      return "Order up";
  }
}

function StepMarker({ state, color }: { state: StepState; color: string }) {
  if (state === "done") {
    return (
      <span className="flex size-5 items-center justify-center rounded-[3px] bg-[#5cf0a6]/15 text-[#5cf0a6]">
        <Check className="size-3.5" aria-hidden="true" />
      </span>
    );
  }
  return (
    <span
      className={
        state === "active"
          ? "size-5 rounded-[3px] border-2 transition-colors"
          : "size-5 rounded-[3px] border border-white/15 transition-colors"
      }
      style={
        state === "active"
          ? { borderColor: color, boxShadow: `0 0 12px ${color}` }
          : undefined
      }
      aria-hidden="true"
    />
  );
}

function rowClass(state: StepState): string {
  const base =
    "relative grid grid-cols-[auto_1fr_auto] items-center gap-3 rounded-md px-3 py-2.5 transition-all duration-500";
  if (state === "active") return `${base} bg-white/[0.06] opacity-100`;
  if (state === "done") return `${base} opacity-100`;
  return `${base} opacity-45`;
}

function OrderTicket({
  cocktail,
  orderNumber,
  snapshot,
  onReplay,
}: {
  cocktail: Cocktail;
  orderNumber: number;
  snapshot: PourSnapshot;
  onReplay: () => void;
}) {
  const maxOz = Math.max(...cocktail.ingredients.map((i) => measureOunces(i.amount)));
  const methodState: StepState =
    snapshot.phase === "mix" || snapshot.phase === "strain"
      ? "active"
      : snapshot.phase === "garnish" || snapshot.phase === "done"
        ? "done"
        : "pending";
  const garnishState: StepState =
    snapshot.phase === "done" ? "done" : snapshot.phase === "garnish" ? "active" : "pending";

  return (
    <motion.div
      className="relative flex flex-col rounded-lg border border-white/10 bg-[#0c1118]/95 p-5 sm:p-6"
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.7, ease: EASE, delay: 0.1 }}
    >
      <AnimatePresence>
        {snapshot.allDone && (
          <motion.span
            className="absolute -top-5 right-3 z-10 rotate-[-8deg] rounded-[3px] border-2 border-[#5cf0a6] bg-[#0c1118] px-2 py-1 font-display text-xs sm:-top-3.5 sm:right-4 sm:text-sm font-semibold uppercase tracking-[0.2em] text-[#5cf0a6] shadow-[0_0_18px_rgba(92,240,166,0.45)]"
            initial={{ opacity: 0, scale: 2.2, rotate: -20 }}
            animate={{ opacity: 1, scale: 1, rotate: -8 }}
            transition={{ type: "spring", stiffness: 380, damping: 16 }}
          >
            Order up
          </motion.span>
        )}
      </AnimatePresence>

      <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#8b93a1]">
        Order {String(orderNumber).padStart(2, "0")}
        <span className="text-white/25">{" // "}</span>
        {GLASS_LABELS[cocktail.glass]}
      </p>
      <h2 className="mt-2 font-display text-4xl font-semibold uppercase leading-none tracking-[0.03em] text-[#f6f4ee] sm:text-5xl">
        {cocktail.name}
      </h2>
      <span
        className="mt-3 block h-[3px] w-16 rounded-[1px]"
        style={{ backgroundColor: cocktail.color, boxShadow: `0 0 14px ${cocktail.color}` }}
        aria-hidden="true"
      />
      <p className="mt-3 text-sm leading-6 text-[#8b93a1]">{cocktail.tagline}</p>

      <div className="mt-4 flex flex-wrap gap-2">
        <span
          className="rounded-[3px] border px-2 py-1 font-mono text-[10px] uppercase tracking-[0.2em]"
          style={{ borderColor: `${cocktail.color}99`, color: cocktail.color }}
        >
          {cocktail.method}
        </span>
        {cocktail.fizzy && (
          <span className="rounded-[3px] border border-white/15 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-[#8b93a1]">
            Sparkling
          </span>
        )}
      </div>

      <h3 className="mt-6 font-mono text-[11px] uppercase tracking-[0.24em] text-[#8b93a1]">
        Ingredients
      </h3>
      <ol className="mt-2 flex flex-col gap-1">
        {cocktail.ingredients.map((ing, i) => {
          const state: StepState =
            snapshot.activePour === i
              ? "active"
              : i < snapshot.pouredCount
                ? "done"
                : "pending";
          const poured = i < snapshot.pouredCount;
          return (
            <li key={ing.name} className={rowClass(state)}>
              {state === "active" && (
                <span
                  className="absolute inset-y-1.5 left-0 w-[2px] rounded-full"
                  style={{ backgroundColor: ing.color, boxShadow: `0 0 10px ${ing.color}` }}
                  aria-hidden="true"
                />
              )}
              <span
                className="size-3 rounded-[2px]"
                style={{
                  backgroundColor: ing.color,
                  boxShadow: state === "active" ? `0 0 12px ${ing.color}` : undefined,
                }}
                aria-hidden="true"
              />
              <span className="min-w-0 text-sm text-[#e7e4dc]">
                <span className="font-mono text-xs font-semibold text-white">{ing.amount}</span>{" "}
                {ing.name}
              </span>
              <span className="flex items-center gap-3">
                <span className="hidden h-1.5 w-16 overflow-hidden rounded-[1px] bg-white/[0.07] sm:block" aria-hidden="true">
                  <span
                    className="block h-full transition-[width] duration-700 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]"
                    style={{
                      width: poured ? `${Math.max(12, (measureOunces(ing.amount) / maxOz) * 100)}%` : "0%",
                      backgroundColor: ing.color,
                    }}
                  />
                </span>
                <StepMarker state={state} color={ing.color} />
              </span>
            </li>
          );
        })}
      </ol>

      <h3 className="mt-5 font-mono text-[11px] uppercase tracking-[0.24em] text-[#8b93a1]">
        Finish
      </h3>
      <ol className="mt-2 flex flex-col gap-1">
        <li className={rowClass(methodState)}>
          <span className="w-3 font-mono text-[10px] text-white/40" aria-hidden="true">
            A
          </span>
          <span className="text-sm text-[#e7e4dc]">{METHOD_STEPS[cocktail.method]}</span>
          <StepMarker state={methodState} color={cocktail.color} />
        </li>
        <li className={rowClass(garnishState)}>
          <span className="w-3 font-mono text-[10px] text-white/40" aria-hidden="true">
            B
          </span>
          <span className="text-sm text-[#e7e4dc]">{cocktail.garnish}</span>
          <StepMarker state={garnishState} color={cocktail.color} />
        </li>
      </ol>

      <div className="mt-5 border-t border-dashed border-white/10 pt-4">
        <h3 className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#8b93a1]">
          Method
        </h3>
        <p className="mt-2 text-sm leading-6 text-[#a9afba]">{cocktail.instructions}</p>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <button type="button" onClick={onReplay} className={BUTTON}>
          <RotateCcw className="size-3.5" aria-hidden="true" />
          Pour again
        </button>
      </div>
    </motion.div>
  );
}

export function RecipeView({
  cocktail,
  runId,
  orderNumber,
  onReset,
  onReplay,
  onNext,
  onPourComplete,
}: {
  cocktail: Cocktail;
  runId: number;
  orderNumber: number;
  onReset: () => void;
  onReplay: () => void;
  onNext: () => void;
  onPourComplete: () => void;
}) {
  // Passed to GSAP only; never used to branch rendered markup.
  const prefersReducedMotion = useReducedMotion();
  const [snapshot, setSnapshot] = useState<PourSnapshot>(INITIAL_SNAPSHOT);
  const firedRef = useRef(false);

  const onSnapshot = useCallback((next: PourSnapshot) => {
    setSnapshot((prev) =>
      prev.pouredCount === next.pouredCount &&
      prev.activePour === next.activePour &&
      prev.phase === next.phase &&
      prev.allDone === next.allDone
        ? prev
        : next
    );
  }, []);

  // A replay starts a fresh show. The scene itself emits the reset snapshot
  // from its layout effect, which runs before this one.
  useEffect(() => {
    firedRef.current = false;
  }, [runId]);

  useEffect(() => {
    if (snapshot.allDone && !firedRef.current) {
      firedRef.current = true;
      onPourComplete();
    }
  }, [snapshot.allDone, onPourComplete]);

  return (
    <motion.div
      className="flex flex-col gap-4"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12, transition: { duration: 0.24 } }}
      transition={{ duration: 0.5, ease: EASE }}
    >
      <div className="flex items-center justify-between gap-3">
        <button type="button" onClick={onReset} className={BUTTON}>
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          Back to drinks
        </button>
        <button type="button" onClick={onNext} className={BUTTON}>
          Next drink
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </button>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
        <div className="relative flex min-h-[420px] flex-col overflow-hidden rounded-lg border border-white/10 bg-[#06080c]">
          {/* Spotlight from above */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background: `radial-gradient(120% 70% at 50% -8%, rgba(255,255,255,0.11), transparent 55%), radial-gradient(70% 40% at 50% 100%, ${cocktail.color}22, transparent 70%)`,
            }}
            aria-hidden="true"
          />
          {/* Back-bar shelf */}
          <div
            className="pointer-events-none absolute inset-x-0 top-[18%] h-px bg-gradient-to-r from-transparent via-white/10 to-transparent"
            aria-hidden="true"
          />
          <div className="pointer-events-none absolute inset-x-8 top-[calc(18%-2.6rem)] flex items-end justify-between opacity-[0.18]" aria-hidden="true">
            {[28, 40, 34, 46, 30, 38, 26].map((h, i) => (
              <span
                key={i}
                className="w-3 rounded-t-[4px] bg-gradient-to-b from-white/70 to-white/10"
                style={{ height: h }}
              />
            ))}
          </div>

          <div className="relative flex items-center justify-between px-4 pt-4 font-mono text-[10px] uppercase tracking-[0.24em] text-[#8b93a1]">
            <span>Now serving</span>
            <span>{String(snapshot.pouredCount).padStart(2, "0")}/{String(cocktail.ingredients.length).padStart(2, "0")}</span>
          </div>

          <div className="relative flex flex-1 items-center justify-center px-4 pb-2 pt-2">
            <GlassScene
              key={runId}
              cocktail={cocktail}
              reducedMotion={Boolean(prefersReducedMotion)}
              onSnapshot={onSnapshot}
            />
          </div>

          <div className="relative border-t border-white/10 bg-black/30 px-4 py-3">
            <p
              className="font-mono text-xs uppercase tracking-[0.2em]"
              style={{ color: snapshot.allDone ? "#5cf0a6" : "#e7e4dc" }}
              aria-live="polite"
            >
              <span className="text-white/30">&gt; </span>
              {statusLine(cocktail, snapshot)}
              <span className="mixer-cursor ml-1 inline-block h-3 w-1.5 translate-y-0.5 bg-current" aria-hidden="true" />
            </p>
          </div>
        </div>

        <OrderTicket
          cocktail={cocktail}
          orderNumber={orderNumber}
          snapshot={snapshot}
          onReplay={onReplay}
        />
      </div>
    </motion.div>
  );
}
