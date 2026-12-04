/** @vitest-environment jsdom */
import React, { forwardRef, createElement } from "react";
import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import { render, screen, cleanup, fireEvent } from "@testing-library/react";
import type { Project } from "@/lib/types";

const MOTION_PROPS = new Set([
  "initial",
  "animate",
  "exit",
  "transition",
  "variants",
  "whileHover",
  "whileTap",
  "whileInView",
]);

let reduced = false;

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
      if (filtered.style && typeof filtered.style === "object") {
        filtered.style = {};
      }
      return createElement(tag, { ...filtered, ref });
    });
  }
  const m = new Proxy(
    {},
    { get: (_t, prop: string) => createMotionComponent(prop) }
  );
  const mv = (v: number) => ({ get: () => v, set: vi.fn() });
  return {
    m,
    useReducedMotion: () => reduced,
    useMotionValue: (v: number) => mv(v),
    useSpring: (v: unknown) => v,
    useTransform: () => mv(0),
  };
});

// next/image renders fine in jsdom but emit a plain img to keep it simple
vi.mock("next/image", () => ({
  default: (props: Record<string, unknown>) =>
    createElement("img", { alt: props.alt as string, className: props.className as string }),
}));

import { ProjectCard } from "../project-card";

const baseProject: Project = {
  title: "Test Project",
  description: "A test project description.",
  role: "Builder",
  tags: ["React", "TypeScript"],
  image: "/test.png",
  featured: false,
  proof: "A working proof point.",
  actionLabel: "Try it",
};

describe("ProjectCard", () => {
  it("offers an inline reaction preview without autoplay or an eager video download", () => {
    const { container } = render(
      <ProjectCard project={{
        ...baseProject,
        preview: {
          src: "/projects/alcubemy-reaction.mp4",
          caption: "Water meets lava. Captured in Alcubemy.",
        },
      }} />
    );
    const video = container.querySelector("video");
    expect(video).not.toBeNull();
    expect(video?.getAttribute("preload")).toBe("none");
    expect(video?.hasAttribute("controls")).toBe(true);
    expect(video?.hasAttribute("playsinline")).toBe(true);
    expect(video?.hasAttribute("autoplay")).toBe(false);
    expect(video?.getAttribute("poster")).toBe(baseProject.image);
    expect(video?.querySelector("source")?.getAttribute("src")).toBe("/projects/alcubemy-reaction.mp4");
    expect(screen.getByText("Water meets lava. Captured in Alcubemy.")).toBeDefined();
  });
  beforeEach(() => {
    reduced = false;
  });
  afterEach(cleanup);

  it("renders title, description, role and tags", () => {
    render(<ProjectCard project={baseProject} />);
    expect(screen.getByText("Test Project")).toBeDefined();
    expect(screen.getByText("A test project description.")).toBeDefined();
    expect(screen.getByText("Builder")).toBeDefined();
    expect(screen.getByText("React")).toBeDefined();
    expect(screen.getByText("A working proof point.")).toBeDefined();
  });

  it("shows the project's honest stage in a lamp color that matches it", () => {
    const { container, rerender } = render(<ProjectCard project={baseProject} />);
    expect(container.querySelector("[data-status]")).toBeNull();
    rerender(<ProjectCard project={{ ...baseProject, status: "Prototype" }} />);
    expect(container.querySelector("[data-status]")?.textContent).toBe("Prototype");
    expect(container.querySelector("article")?.getAttribute("data-accent")).toBe("red");
    rerender(<ProjectCard project={{ ...baseProject, status: "Shipped" }} />);
    expect(container.querySelector("article")?.getAttribute("data-accent")).toBe("green");
  });

  it("shows the live build's version next to the role when a project has one", () => {
    const { container, rerender } = render(<ProjectCard project={baseProject} />);
    expect(container.querySelector("[data-version]")).toBeNull();
    rerender(<ProjectCard project={{ ...baseProject, version: "0.8.0" }} />);
    expect(container.querySelector("[data-version]")?.textContent).toBe(" · v0.8.0");
  });

  it("applies hover zoom class to the image", () => {
    const { container } = render(<ProjectCard project={baseProject} />);
    const img = container.querySelector("img");
    expect(img?.className).toContain("group-hover:scale-[1.03]");
  });

  it("handles pointer interactions without crashing", () => {
    const { container } = render(<ProjectCard project={baseProject} />);
    const wrapper = container.firstElementChild as HTMLElement;
    fireEvent.pointerMove(wrapper, { clientX: 10, clientY: 10 });
    fireEvent.pointerLeave(wrapper);
    expect(wrapper).toBeDefined();
  });

  it("renders without image using a labeled typographic cover", () => {
    const noImage: Project = { ...baseProject, image: "" };
    const { container } = render(<ProjectCard project={noImage} />);
    const cover = container.querySelector("[data-cover='fallback']");
    expect(cover).not.toBeNull();
    expect(cover?.textContent).toContain("React");
  });

  it("still renders under reduced motion", () => {
    reduced = true;
    render(<ProjectCard project={baseProject} />);
    expect(screen.getByText("Test Project")).toBeDefined();
  });

  it("renders identical markup whether or not reduced motion is on", () => {
    reduced = false;
    const first = render(<ProjectCard project={baseProject} />);
    const motionHtml = first.container.innerHTML;
    first.unmount();
    reduced = true;
    const second = render(<ProjectCard project={baseProject} />);
    expect(second.container.innerHTML).toBe(motionHtml);
  });

  it("exposes the title as a heading for the page outline", () => {
    render(<ProjectCard project={baseProject} />);
    expect(screen.getByRole("heading", { level: 3, name: "Test Project" })).toBeDefined();
  });

  it("uses actionLabel on liveUrl and keeps GitHub as Code", () => {
    render(
      <ProjectCard
        project={{
          ...baseProject,
          liveUrl: "https://example.com",
          githubUrl: "https://github.com/example/repo",
          actionLabel: "Open demo",
        }}
      />
    );
    expect(screen.getByText("Open demo")).toBeDefined();
    expect(screen.getByText("Code")).toBeDefined();
  });

  it("uses actionLabel on githubUrl when it is the only CTA", () => {
    render(
      <ProjectCard
        project={{
          ...baseProject,
          githubUrl: "https://github.com/example/repo",
          actionLabel: "Read code",
        }}
      />
    );
    expect(screen.getByText("Read code")).toBeDefined();
    expect(screen.queryByText("Code")).toBeNull();
  });
});
