/** @vitest-environment jsdom */
import React, { forwardRef, createElement, Fragment } from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup, within } from "@testing-library/react";
import { CocktailMixer } from "../index";

// Mock visitor context
const mockAwardXP = vi.fn();
const mockTrackEvent = vi.fn();
const mockUnlockAchievement = vi.fn();

vi.mock("@/hooks/use-visitor", () => ({
  useVisitor: () => ({
    profile: null,
    awardXP: mockAwardXP,
    trackEvent: mockTrackEvent,
    unlockAchievement: mockUnlockAchievement,
    refreshProfile: vi.fn(),
  }),
}));

vi.mock("@/hooks/use-easter-egg", () => ({
  useEasterEgg: () => ({
    discover: vi.fn(),
    isDiscovered: () => false,
  }),
}));

// Motion props to strip from rendered elements
const MOTION_PROPS = new Set([
  "initial",
  "animate",
  "exit",
  "transition",
  "variants",
  "whileHover",
  "whileTap",
  "whileInView",
  "whileFocus",
]);

// Mock motion/react to render children immediately without animation
vi.mock("motion/react", () => {
  function createMotionComponent(tag: string) {
    return forwardRef(function MotionComponent(
      props: Record<string, unknown>,
      ref: React.Ref<HTMLElement>
    ) {
      const filtered: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(props)) {
        if (!MOTION_PROPS.has(k)) filtered[k] = v;
      }
      return createElement(tag, { ...filtered, ref });
    });
  }

  // Cache per tag so component identity is stable across renders, like the
  // real library; a fresh type each render would remount every motion node.
  const cache = new Map<string, ReturnType<typeof createMotionComponent>>();
  const motionProxy = new Proxy(
    {},
    {
      get(_target: Record<string, unknown>, prop: string) {
        if (!cache.has(prop)) cache.set(prop, createMotionComponent(prop));
        return cache.get(prop);
      },
    }
  );

  return {
    motion: motionProxy,
    useReducedMotion: () => false,
    useMotionValue: () => ({ set: () => {}, get: () => 0 }),
    useSpring: () => 0,
    AnimatePresence: ({
      children,
    }: {
      children: React.ReactNode;
    }) => createElement(Fragment, null, children),
  };
});

describe("CocktailMixer component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  afterEach(() => {
    cleanup();
  });

  it("renders 6 cocktail cards on initial load", () => {
    render(<CocktailMixer />);

    expect(screen.getByText("Margarita")).toBeInTheDocument();
    expect(screen.getByText("Paloma")).toBeInTheDocument();
    expect(screen.getByText("Tequila Sunrise")).toBeInTheDocument();
    expect(screen.getByText("Whiskey Sour")).toBeInTheDocument();
    expect(screen.getByText("Old Fashioned")).toBeInTheDocument();
    expect(screen.getByText("Salty Dog")).toBeInTheDocument();
  });

  it("does not show The Cosmonaut initially", () => {
    render(<CocktailMixer />);
    expect(screen.queryByText("The Cosmonaut")).not.toBeInTheDocument();
  });

  it("navigates to recipe view on cocktail click", () => {
    render(<CocktailMixer />);

    const margaritaBtn = screen.getByRole("button", { name: /Margarita/i });
    fireEvent.click(margaritaBtn);

    expect(screen.getByText("Back to drinks")).toBeInTheDocument();
    expect(screen.getByText("Ingredients")).toBeInTheDocument();
  });

  it("navigates back to selection grid", () => {
    render(<CocktailMixer />);

    const margaritaBtn = screen.getByRole("button", { name: /Margarita/i });
    fireEvent.click(margaritaBtn);

    fireEvent.click(screen.getByText("Back to drinks"));

    expect(
      screen.getByRole("heading", { name: "The Cosmonaut’s Bar" })
    ).toBeInTheDocument();
  });

  it("frames the mixer as a personal bar and explains the unlock", () => {
    render(<CocktailMixer />);

    expect(
      screen.getByRole("heading", { name: "The Cosmonaut’s Bar" })
    ).toBeInTheDocument();
    expect(screen.getByText("0 of 6 mixed")).toBeInTheDocument();
    expect(
      screen.getByText(/Mix all six house drinks to unlock Travis's secret recipe/i)
    ).toBeInTheDocument();
  });

  it("shows saved progress toward the secret recipe", () => {
    localStorage.setItem(
      "cocktails_made",
      JSON.stringify(["Margarita", "Paloma", "Tequila Sunrise"])
    );

    render(<CocktailMixer />);

    expect(screen.getByText("3 of 6 mixed")).toBeInTheDocument();
  });

  it("moves to the next drink from the recipe view", () => {
    render(<CocktailMixer />);
    fireEvent.click(screen.getByRole("button", { name: /Margarita/i }));
    fireEvent.click(screen.getByRole("button", { name: /Next drink/i }));
    expect(
      screen.getByRole("heading", { level: 2, name: "Paloma" })
    ).toBeInTheDocument();
  });

  it("offers a replay of the pour", () => {
    render(<CocktailMixer />);
    fireEvent.click(screen.getByRole("button", { name: /Margarita/i }));
    expect(
      screen.getByRole("button", { name: /Pour again/i })
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Pour again/i }));
    expect(screen.getByText("Ingredients")).toBeInTheDocument();
  });

  it("serves The Cosmonaut once all six house drinks are mixed", () => {
    localStorage.setItem(
      "cocktails_made",
      JSON.stringify([
        "Margarita",
        "Paloma",
        "Tequila Sunrise",
        "Whiskey Sour",
        "Old Fashioned",
        "Salty Dog",
      ])
    );
    render(<CocktailMixer />);
    expect(screen.getByText("The Cosmonaut")).toBeInTheDocument();
    expect(screen.getByText("6 of 6 mixed")).toBeInTheDocument();
  });

  it("shows method badge in recipe view", () => {
    render(<CocktailMixer />);
    fireEvent.click(screen.getByRole("button", { name: /Margarita/i }));
    const ticket = screen
      .getByRole("heading", { level: 2, name: "Margarita" })
      .closest("div")!;
    expect(within(ticket).getByText("shaken")).toBeInTheDocument();
  });

  it("hides the menu while a drink is showing, then brings it back", () => {
    render(<CocktailMixer />);
    const card = screen.getByRole("button", { name: /Margarita/i });
    fireEvent.click(card);
    // Kept mounted (no teardown cost), just hidden from view and a11y.
    expect(card).toBeInTheDocument();
    expect(card.closest("[hidden]")).not.toBeNull();
    expect(screen.queryByRole("button", { name: /Margarita/i })).toBeNull();

    fireEvent.click(screen.getByText("Back to drinks"));
    expect(card.closest("[hidden]")).toBeNull();
    expect(screen.getByRole("button", { name: /Margarita/i })).toBe(card);
  });
});
