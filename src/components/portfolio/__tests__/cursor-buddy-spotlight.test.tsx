/** @vitest-environment jsdom */
import React from "react";
import { describe, it, expect, afterEach } from "vitest";
import { render, screen, cleanup, within } from "@testing-library/react";
import { CursorBuddySpotlight } from "../cursor-buddy-spotlight";

describe("CursorBuddySpotlight", () => {
  afterEach(cleanup);

  it("pins Cursor Buddy with a direct Windows download and a details page", () => {
    render(<CursorBuddySpotlight />);
    const section = screen.getByRole("region", { name: "Cursor Buddy" });
    expect(section.id).toBe("cursor-buddy");
    expect(within(section).getByRole("heading", { level: 2, name: "Cursor Buddy" })).toBeDefined();

    const download = within(section).getByRole("link", { name: "Download for Windows" });
    expect(download.getAttribute("href")).toBe(
      "https://github.com/CosmonautJones/cursor-buddy-releases/releases/latest"
    );
    expect(download.getAttribute("rel")).toContain("noopener");
    expect(within(section).getByRole("link", { name: "How it works" }).getAttribute("href")).toBe(
      "/work/cursor-buddy"
    );
  });

  it("shows the product screenshot, labelled as a synthetic page", () => {
    render(<CursorBuddySpotlight />);
    const shot = screen.getByRole("img", { name: /Cursor Buddy circling a work order/ });
    expect(shot.getAttribute("src")).toContain("cursor-buddy.jpg");
    expect(screen.getByText("Synthetic test page")).toBeDefined();
  });

  it("frames the panel with four decorative HUD corners", () => {
    const { container } = render(<CursorBuddySpotlight />);
    const corners = container.querySelectorAll(".hud-frame > .hud-corner");
    expect(corners).toHaveLength(4);
    corners.forEach((corner) => expect(corner.getAttribute("aria-hidden")).toBe("true"));
  });
});
