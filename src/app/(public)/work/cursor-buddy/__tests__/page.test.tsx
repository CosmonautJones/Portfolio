/** @vitest-environment jsdom */
import React from "react";
import { describe, it, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { existsSync } from "node:fs";
import path from "node:path";
import CursorBuddyPage from "../page";
import { CURSOR_BUDDY } from "@/lib/cursor-buddy";
import { PROJECTS } from "@/lib/constants";

describe("Cursor Buddy page", () => {
  afterEach(cleanup);

  it("offers the public installer and is honest about requirements and source", () => {
    render(<CursorBuddyPage />);
    expect(screen.getByRole("heading", { level: 1, name: "Cursor Buddy" })).toBeDefined();
    expect(screen.getByRole("link", { name: /Download for Windows/ }).getAttribute("href")).toBe(CURSOR_BUDDY.downloadUrl);
    expect(screen.getByText(/Windows 10 or 11/)).toBeDefined();
    expect(screen.getByText(/A ChatGPT plan/)).toBeDefined();
    expect(screen.getByText(/not code-signed yet/)).toBeDefined();
    expect(screen.getByText(/source code is private/)).toBeDefined();
  });

  it("explains all four access levels", () => {
    render(<CursorBuddyPage />);
    for (const level of ["Look only", "Ask every action", "Ask once per task", "Autopilot"]) {
      expect(screen.getByText(level)).toBeDefined();
    }
    expect(screen.getAllByText(/never types into password fields/).length).toBeGreaterThan(0);
  });

  it("ships every image it shows", () => {
    for (const src of [CURSOR_BUDDY.image.src, ...CURSOR_BUDDY.gallery.map((shot) => shot.src)]) {
      expect(existsSync(path.join(process.cwd(), "public", src))).toBe(true);
    }
  });

  it("is the first project and links to this page", () => {
    expect(PROJECTS[0]).toMatchObject({
      title: "Cursor Buddy",
      featured: true,
      demoUrl: "/work/cursor-buddy",
      image: "/projects/cursor-buddy.jpg",
    });
  });
});
