/** @vitest-environment jsdom */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { PROJECTS } from "@/lib/constants";
import VoxelFrontPage from "../page";

const GAME_DIR = path.join(process.cwd(), "public", "voxel-front");

describe("Voxel Front case study", () => {
  afterEach(cleanup);

  it("ships the round eight controls and integer cache tags", () => {
    const html = readFileSync(path.join(GAME_DIR, "index.html"), "utf8");
    for (const id of ["cap0", "cap1", "sqLabel", "keys"]) expect(html).toContain(`id="${id}"`);
    const tags = [...html.matchAll(/\?v=([^"]+)"/g)];
    expect(tags.length).toBeGreaterThan(30);
    for (const [, tag] of tags) expect(tag).toMatch(/^\d+$/);
  });

  it("leads with the playable build, the code and every capture", () => {
    render(<VoxelFrontPage />);
    const play = screen.getByRole("link", { name: "Play Voxel Front" });
    expect(play.getAttribute("href")).toBe("/voxel-front/index.html");
    const code = screen.getByRole("link", { name: "Read code" });
    expect(code.getAttribute("href")).toBe("https://github.com/CosmonautJones/voxel-front");
    expect(screen.getAllByRole("img")).toHaveLength(15);
    for (const shot of ["plans", "house", "craters", "line", "night", "smoke", "breach", "cutaway", "path", "skirmish", "build", "campaign", "briefing", "mission"]) {
      expect(existsSync(path.join(process.cwd(), "public", "projects", `voxel-front-${shot}.jpg`))).toBe(true);
    }
  });

  it("describes the skirmish: supply, bases and the red commander", () => {
    render(<VoxelFrontPage />);
    expect(screen.getByText("Skirmish: supply, bases and a red commander")).toBeDefined();
    expect(screen.getAllByText(/supply flags/).length).toBeGreaterThan(0);
    expect(screen.queryAllByText(/Economy and base building come later/)).toHaveLength(0);
  });

  it("describes the campaign: The Long Week", () => {
    render(<VoxelFrontPage />);
    expect(screen.getByText("Campaign: The Long Week")).toBeDefined();
    expect(screen.queryAllByText(/Next comes a campaign/)).toHaveLength(0);
  });

  it("credits the engine it is built on and links back to it", () => {
    render(<VoxelFrontPage />);
    expect(screen.getAllByText(/Voxel Demolition/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/structural solver/).length).toBeGreaterThan(0);
  });

  it("shows the version of the build that is actually shipped", () => {
    const html = readFileSync(path.join(GAME_DIR, "index.html"), "utf8");
    const shipped = html.match(/<i>v(\d+\.\d+\.\d+)<\/i>/)?.[1];
    expect(shipped).toBeTruthy();
    // Bump PROJECTS' Voxel Front version whenever a new build is shipped (scripts/ship-voxel-front.sh).
    expect(PROJECTS.find((item) => item.title === "Voxel Front")?.version).toBe(shipped);
    render(<VoxelFrontPage />);
    expect(screen.getByText(`Version ${shipped}`)).toBeDefined();
  });

  it("matches the project card and ships a complete, CSP-safe build", () => {
    const project = PROJECTS.find((item) => item.title === "Voxel Front");
    expect(project).toMatchObject({
      image: "/projects/voxel-front.jpg",
      liveUrl: "/voxel-front/index.html",
      githubUrl: "https://github.com/CosmonautJones/voxel-front",
      caseStudyUrl: "/work/voxel-front",
      playground: true,
      featured: false,
      actionLabel: "Play Voxel Front",
    });

    const html = readFileSync(path.join(GAME_DIR, "index.html"), "utf8");
    expect(html).toContain("<title>Voxel Front");
    // Only Google Fonts may load from outside; the site CSP allows nothing else.
    const external = [...html.matchAll(/(?:src|href)="(https?:\/\/[^"]+)"/g)].map((m) => new URL(m[1]).host);
    expect(external.every((host) => ["fonts.googleapis.com", "fonts.gstatic.com"].includes(host))).toBe(true);
    expect(html).not.toContain("cdn.jsdelivr.net");
    expect(html).toContain('"three":"./vendor/three/three.module.js"');
    expect(html).toContain('"three/addons/":"./vendor/three/addons/"');

    // Every module the import map names, plus the post-processing passes loaded at run time, must ship.
    const mapped = [...html.matchAll(/"(\.\/js\/[^"?]+)\?v=\d+"/g)].map((m) => m[1]);
    expect(mapped.length).toBeGreaterThan(20);
    for (const file of [
      ...mapped,
      "./js/rts/main.js",
      "./vendor/three/LICENSE",
      ...["EffectComposer", "RenderPass", "UnrealBloomPass", "OutputPass", "ShaderPass", "Pass", "MaskPass"].map(
        (pass) => `./vendor/three/addons/postprocessing/${pass}.js`
      ),
      ...["CopyShader", "LuminosityHighPassShader", "OutputShader"].map((s) => `./vendor/three/addons/shaders/${s}.js`),
      "./snd/blast.mp3",
    ]) {
      expect(existsSync(path.join(GAME_DIR, file)), `${file} should ship`).toBe(true);
    }
    // The browser tests and design notes stay in the repo, not on the site.
    expect(existsSync(path.join(GAME_DIR, "tests"))).toBe(false);
    expect(existsSync(path.join(GAME_DIR, "docs"))).toBe(false);
  });
});
