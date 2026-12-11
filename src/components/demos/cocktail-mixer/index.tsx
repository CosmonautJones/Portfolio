"use client";

import { useState, useRef, useCallback, useEffect, useMemo } from "react";
import { AnimatePresence } from "motion/react";
import { useVisitor } from "@/hooks/use-visitor";
import { useEasterEgg } from "@/hooks/use-easter-egg";
import type { Cocktail } from "./types";
import { COCKTAILS, THE_COSMONAUT } from "./data";
import { useCocktailProgress } from "./hooks";
import { SelectionGrid } from "./components/selection-grid";
import { RecipeView } from "./components/recipe-view";

const HOUSE_COUNT = COCKTAILS.length;

/* Stage-only CSS. Loops pause for reduced motion via the last rule. */
const STAGE_STYLES = `
.mixer-stage {
  background:
    radial-gradient(60rem 26rem at 12% -12%, rgba(76, 201, 255, 0.10), transparent 70%),
    radial-gradient(42rem 22rem at 100% 0%, rgba(255, 84, 104, 0.08), transparent 70%),
    radial-gradient(50rem 24rem at 50% 115%, rgba(92, 240, 166, 0.06), transparent 70%),
    linear-gradient(180deg, #0a0e16 0%, #07090d 55%, #090a0f 100%);
}
/*
 * Starfield is static on purpose. Animating it (background-position, or
 * even a transformed masked layer) repainted the whole stage and dropped
 * the idle menu from 60 to 18-37 fps on machines without GPU raster.
 */
.mixer-stars-mask {
  overflow: hidden;
  mask-image: linear-gradient(180deg, #000 0%, rgba(0,0,0,.55) 45%, transparent 85%);
}
.mixer-stars {
  position: absolute;
  inset: 0;
  background-image:
    radial-gradient(1px 1px at 22px 34px, rgba(255,255,255,.75), transparent 60%),
    radial-gradient(1px 1px at 140px 80px, rgba(255,255,255,.5), transparent 60%),
    radial-gradient(1.4px 1.4px at 210px 160px, rgba(190,230,255,.7), transparent 60%),
    radial-gradient(1px 1px at 80px 200px, rgba(255,255,255,.45), transparent 60%),
    radial-gradient(1.2px 1.2px at 260px 40px, rgba(255,210,220,.55), transparent 60%),
    radial-gradient(1px 1px at 300px 230px, rgba(255,255,255,.4), transparent 60%);
  background-size: 320px 260px;
}

.mixer-neon-blue {
  color: #e6f7ff;
  text-shadow: 0 0 2px #fff, 0 0 8px #4cc9ff, 0 0 22px rgba(76, 201, 255, .65), 0 0 48px rgba(76, 201, 255, .35);
}
.mixer-neon-red {
  color: #ffe9ec;
  border-color: #ff5468;
  text-shadow: 0 0 2px #fff, 0 0 8px #ff5468, 0 0 22px rgba(255, 84, 104, .7);
  box-shadow: 0 0 10px rgba(255, 84, 104, .75), 0 0 30px rgba(255, 84, 104, .35), inset 0 0 12px rgba(255, 84, 104, .45);
  animation: mixer-flicker 4.5s linear 0.4s both, mixer-hum 3.2s ease-in-out 5s infinite;
}
@keyframes mixer-flicker {
  0% { opacity: .12; }
  6% { opacity: 1; }
  8% { opacity: .2; }
  11% { opacity: 1; }
  13% { opacity: .35; }
  15%, 62% { opacity: 1; }
  64% { opacity: .55; }
  66%, 100% { opacity: 1; }
}
@keyframes mixer-hum { 0%, 100% { opacity: 1; } 50% { opacity: .9; } }

.mixer-twinkle { animation: mixer-twinkle 2.4s ease-in-out infinite; }
@keyframes mixer-twinkle { 0%, 100% { opacity: .95; } 50% { opacity: .2; } }

.mixer-slosh { animation: mixer-slosh 2.6s linear infinite; animation-play-state: paused; }
.mixer-card:hover .mixer-slosh, .mixer-card:focus-visible .mixer-slosh { animation-play-state: running; }
@keyframes mixer-slosh { to { transform: translateX(-40px); } }

.mixer-sheen { transform: translateX(-160%) skewX(-18deg); }
.mixer-card:hover .mixer-sheen, .mixer-card:focus-visible .mixer-sheen { animation: mixer-sweep .9s cubic-bezier(.16,1,.3,1); }
@keyframes mixer-sweep { from { transform: translateX(-160%) skewX(-18deg); } to { transform: translateX(420%) skewX(-18deg); } }

.mixer-static {
  background-image: repeating-linear-gradient(0deg, rgba(255,255,255,.035) 0 1px, transparent 1px 3px);
  animation: mixer-static 1.2s steps(6) infinite;
}
@keyframes mixer-static { to { background-position: 0 -18px; } }

/* Nebula: a wide gradient layer that slides by transform (no repaints). */
.mixer-nebula { isolation: isolate; background: #120a2e; }
.mixer-nebula-layer {
  position: absolute;
  inset: 0 auto 0 0;
  width: 260%;
  z-index: -1;
  background: linear-gradient(115deg, #120a2e, #3b1d8f 30%, #7c1d7a 55%, #1b2a6b 80%, #120a2e);
  will-change: transform;
  animation: mixer-nebula 14s ease-in-out infinite;
}
@keyframes mixer-nebula { 0%, 100% { transform: translate3d(0, 0, 0); } 50% { transform: translate3d(-61.5%, 0, 0); } }

.mixer-fade-in { animation: mixer-fade-in .45s cubic-bezier(.16,1,.3,1) both; }
@keyframes mixer-fade-in { from { opacity: 0; transform: translateY(10px); } }

.mixer-cursor { animation: mixer-cursor 1s steps(1) infinite; }
@keyframes mixer-cursor { 50% { opacity: 0; } }

@media (prefers-reduced-motion: reduce) {
  .mixer-stage *, .mixer-stage *::before, .mixer-stage *::after { animation: none !important; }
}
`;

function FlightGauge({ mixed }: { mixed: number }) {
  const count = Math.min(mixed, HOUSE_COUNT);
  return (
    <div className="w-full min-w-[13rem] sm:w-auto">
      <div className="flex items-baseline justify-between gap-6 font-mono text-[11px] uppercase tracking-[0.2em] text-[#8b93a1]">
        <span className="whitespace-nowrap">Flight log</span>
        <span className="whitespace-nowrap text-[#ece9df]">{`${count} of ${HOUSE_COUNT} mixed`}</span>
      </div>
      <div
        className="mt-2.5 grid grid-cols-6 gap-1"
        role="progressbar"
        aria-label="House drinks mixed"
        aria-valuemin={0}
        aria-valuemax={HOUSE_COUNT}
        aria-valuenow={count}
      >
        {Array.from({ length: HOUSE_COUNT }, (_, i) => (
          <span
            key={i}
            className={
              i < count
                ? "h-2 rounded-[2px] bg-[#5cf0a6] shadow-[0_0_10px_rgba(92,240,166,0.7)] transition-all duration-500"
                : "h-2 rounded-[2px] bg-white/[0.07] transition-all duration-500"
            }
            style={{ transitionDelay: `${i * 60}ms` }}
          />
        ))}
      </div>
    </div>
  );
}

/** Skip view-switch fades for reduced motion (and where matchMedia is missing). */
function prefersInstant(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return true;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * The menu stays mounted while a drink is showing; it is only hidden.
 * Unmounting it (7 cards, each a full SVG glass) cost ~50 ms of DOM teardown
 * on the frame after a click, and rebuilding it again on Back.
 */
type MenuState = "shown" | "leaving" | "hidden" | "returning";
const MENU_FADE_MS = 220;

export function CocktailMixer() {
  const [selectedDrink, setSelectedDrink] = useState<Cocktail | null>(null);
  const [menuState, setMenuState] = useState<MenuState>("shown");
  const [runId, setRunId] = useState(0);
  const pourCompleteRef = useRef(false);
  const stageRef = useRef<HTMLElement>(null);
  const selectedRef = useRef<Cocktail | null>(null);
  const leaveTimer = useRef<number | undefined>(undefined);
  selectedRef.current = selectedDrink;

  useEffect(() => () => window.clearTimeout(leaveTimer.current), []);

  const { awardXP, trackEvent, unlockAchievement } = useVisitor();
  const { discover } = useEasterEgg();
  const { madeCocktails, cosmonautUnlocked, markMade } = useCocktailProgress();

  const visibleCocktails = useMemo(
    () => (cosmonautUnlocked ? [...COCKTAILS, THE_COSMONAUT] : COCKTAILS),
    [cosmonautUnlocked]
  );
  const houseMixed = COCKTAILS.filter((c) => madeCocktails.has(c.name)).length;

  const bringStageIntoView = useCallback(() => {
    const stage = stageRef.current;
    if (!stage || typeof window === "undefined") return;
    const top = stage.getBoundingClientRect().top;
    if (top < 0 || top > window.innerHeight * 0.4) {
      const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      stage.scrollIntoView?.({ behavior: reduce ? "auto" : "smooth", block: "start" });
    }
  }, []);

  const handleSelect = useCallback(
    (cocktail: Cocktail) => {
      pourCompleteRef.current = false;
      window.clearTimeout(leaveTimer.current);

      const show = () => {
        setRunId((n) => n + 1);
        setMenuState("hidden");
        setSelectedDrink(cocktail);
        bringStageIntoView();
      };

      // Drink to drink, or reduced motion: swap straight away.
      if (selectedRef.current || prefersInstant()) {
        show();
        return;
      }
      // Fade the menu out first, then mount the drink while nothing is moving.
      setMenuState("leaving");
      leaveTimer.current = window.setTimeout(show, MENU_FADE_MS);
    },
    [bringStageIntoView]
  );

  const handleReset = useCallback(() => {
    pourCompleteRef.current = false;
    setSelectedDrink(null);
    // Otherwise the menu returns once the drink view has finished exiting.
    if (prefersInstant()) setMenuState("shown");
  }, []);

  const handleRecipeExited = useCallback(() => {
    if (!selectedRef.current) setMenuState("returning");
  }, []);

  const handleReplay = useCallback(() => {
    pourCompleteRef.current = false;
    setRunId((n) => n + 1);
  }, []);

  const handleNext = useCallback(() => {
    if (!selectedDrink) return;
    const index = visibleCocktails.findIndex((c) => c.name === selectedDrink.name);
    handleSelect(visibleCocktails[(index + 1) % visibleCocktails.length]);
  }, [selectedDrink, visibleCocktails, handleSelect]);

  const handlePourComplete = useCallback(() => {
    if (pourCompleteRef.current || !selectedDrink) return;
    pourCompleteRef.current = true;

    const name = selectedDrink.name;
    trackEvent("make_cocktail", { cocktail: name });
    awardXP("use_demo");
    markMade(name);

    const updatedCount = madeCocktails.has(name)
      ? madeCocktails.size
      : madeCocktails.size + 1;
    if (updatedCount >= 6) {
      unlockAchievement("mixologist");
    }

    if (selectedDrink.isSecret) {
      discover("cosmonaut_cocktail");
    }
  }, [
    selectedDrink,
    madeCocktails,
    trackEvent,
    awardXP,
    markMade,
    unlockAchievement,
    discover,
  ]);

  return (
    <section
      ref={stageRef}
      className="mixer-stage relative isolate mx-auto max-w-5xl scroll-mt-24 overflow-hidden rounded-xl border border-white/10 text-[#ece9df] shadow-[0_40px_120px_-40px_rgba(0,0,0,0.8)]"
    >
      <style dangerouslySetInnerHTML={{ __html: STAGE_STYLES }} />
      <div className="mixer-stars-mask pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="mixer-stars" />
      </div>
      <div
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-px bg-gradient-to-r from-transparent via-[#4cc9ff]/60 to-transparent"
        aria-hidden="true"
      />

      <div className="flex flex-col gap-8 p-5 sm:p-8">
        <header className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-3xl">
            <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.3em] text-[#5cf0a6]">
              House menu <span className="text-white/25">{"//"}</span> Low orbit{" "}
              <span className="text-white/25">{"//"}</span> Open late
            </p>
            <h2 className="font-display text-[clamp(1.75rem,8vw,2.4rem)] font-semibold uppercase leading-[0.95] tracking-[0.04em] sm:text-[3.3rem] lg:text-6xl">
              <span className="mixer-neon-blue">The Cosmonaut’s</span>{" "}
              <span className="mixer-neon-red ml-1 inline-block rounded-[3px] border-2 px-2.5 py-0.5 align-middle text-[0.8em]">
                Bar
              </span>
            </h2>
            <p className="mt-4 max-w-md text-sm leading-6 text-[#8b93a1]">
              Pick a drink and watch it get built, one pour at a time. The
              recipes are real. Your tasting flight is saved in this browser.
            </p>
          </div>
          <FlightGauge mixed={houseMixed} />
        </header>

        <div
          hidden={menuState === "hidden"}
          className={
            menuState === "leaving"
              ? "pointer-events-none -translate-y-2 opacity-0 transition-[opacity,transform] duration-200 ease-out"
              : menuState === "returning"
                ? "mixer-fade-in"
                : undefined
          }
        >
          <SelectionGrid
            cocktails={visibleCocktails}
            madeCocktails={madeCocktails}
            houseMixed={houseMixed}
            onSelect={handleSelect}
          />
        </div>

        <AnimatePresence mode="wait" initial={false} onExitComplete={handleRecipeExited}>
          {selectedDrink && (
            <RecipeView
              key={selectedDrink.name}
              runId={runId}
              cocktail={selectedDrink}
              orderNumber={visibleCocktails.findIndex((c) => c.name === selectedDrink.name) + 1}
              onReset={handleReset}
              onReplay={handleReplay}
              onNext={handleNext}
              onPourComplete={handlePourComplete}
            />
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
