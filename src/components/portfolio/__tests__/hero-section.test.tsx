/** @vitest-environment jsdom */
import React from "react";
import { describe, it, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { HeroSection } from "../hero-section";

describe("HeroSection", () => {
  afterEach(cleanup);

  it("makes role, production background, and location understandable on arrival", () => {
    render(<HeroSection />);
    expect(screen.getByRole("region", { name: "Hero" })).toBeDefined();
    expect(screen.getByRole("heading", { level: 1, name: "Travis Jones" })).toBeDefined();
    expect(screen.getByText("Software Engineer | Legacy Modernization & Applied AI")).toBeDefined();
    expect(screen.getByText(/Ypsilanti, Michigan/i)).toBeDefined();
    const lede = screen.getByTestId("hero-lede");
    expect(lede.textContent).toMatch(/Eight years.*manufacturing ERP at Global Shop Solutions/);
    expect(lede.textContent).toMatch(/strongest production work is in COBOL and VB.NET/);
  });

  it("renders the supplied portrait with responsive sizing and eager loading", () => {
    render(<HeroSection />);
    const portrait = screen.getByRole("img", { name: "Travis Jones seated in a plaid shirt" });
    expect(portrait.getAttribute("src")).toContain("travis-jones.webp");
    expect(portrait.getAttribute("srcset")).toBeTruthy();
    expect(portrait.getAttribute("sizes")).toContain("(max-width: 767px)");
    expect(portrait.getAttribute("loading")).not.toBe("lazy");
    expect(portrait.closest("figure")?.querySelector("figcaption")?.textContent).toMatch(/Ypsilanti, Michigan/);
  });

  it("offers the exact PDF and email directly, without an intermediate page", () => {
    render(<HeroSection />);
    const resume = screen.getByRole("link", { name: "Download resume PDF" });
    expect(resume.getAttribute("href")).toBe("/resume/Travis-Jones-Resume.pdf");
    expect(resume.hasAttribute("download")).toBe(true);
    expect(screen.getByRole("link", { name: "Email me" }).getAttribute("href")).toBe("mailto:travisjohn.jones@gmail.com");
    expect(screen.getByRole("link", { name: "Selected work" }).getAttribute("href")).toBe("#selected-work");
  });

  it("points to the featured Cursor Buddy build from the top of the page", () => {
    render(<HeroSection />);
    expect(screen.getByRole("link", { name: /New build: Cursor Buddy/ }).getAttribute("href")).toBe("#cursor-buddy");
  });

  it("reads out real telemetry: availability, coordinates, and the site build", () => {
    render(<HeroSection />);
    const status = screen.getByLabelText("Status");
    expect(status.textContent).toContain("Open to roles in Michigan or remote");
    expect(status.textContent).toContain("42.24° N 83.61° W");
    expect(status.textContent).toMatch(/Rev \d+\.\d+\.\d+/);
  });
});
