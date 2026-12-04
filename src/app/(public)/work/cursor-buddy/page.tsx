import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowDownToLine, Github, MousePointer2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HudCorners } from "@/components/ui/hud-corners";
import { CURSOR_BUDDY } from "@/lib/cursor-buddy";

export const metadata: Metadata = {
  title: "Cursor Buddy",
  description:
    "A voice and vision AI buddy for Windows that lives by your cursor. Hold Ctrl+Alt, ask, and it talks back while it points at and draws on your screen.",
};

const ACCESS_LEVELS = [
  ["Look only", "Explains and points instead of acting."],
  ["Ask every action", "Glides to each step, highlights it, and waits for Enter or a yes."],
  ["Ask once per task", "Shows the plan as a numbered list. One Enter runs the whole task. This is the default."],
  ["Autopilot", "Acts without asking, except risky steps like sending, deleting, paying, or installing."],
] as const;

export default function CursorBuddyPage() {
  return (
    <article className="container mx-auto max-w-5xl px-6 py-16 sm:py-24">
      <Link href="/work" className="mb-12 inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to projects
      </Link>

      <header className="max-w-2xl">
        <div className="mb-6 flex items-center gap-3 text-sm text-muted-foreground">
          <MousePointer2 className="size-6 text-phosphor" aria-hidden="true" />
          <span>{CURSOR_BUDDY.platform}</span>
        </div>
        <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">{CURSOR_BUDDY.title}</h1>
        <p className="mt-5 text-2xl font-medium tracking-tight">{CURSOR_BUDDY.tagline}</p>
        <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{CURSOR_BUDDY.summary}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild size="lg" className="min-h-11 rounded-full">
            <a href={CURSOR_BUDDY.downloadUrl} target="_blank" rel="noopener noreferrer">
              <ArrowDownToLine className="size-4" aria-hidden="true" /> Download for Windows
            </a>
          </Button>
          <Button asChild size="lg" variant="outline" className="min-h-11 rounded-full">
            <a href={CURSOR_BUDDY.releasesRepo} target="_blank" rel="noopener noreferrer">
              <Github className="size-4" aria-hidden="true" /> Releases on GitHub
            </a>
          </Button>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Free · Installs per user, no admin rights · Updates itself
        </p>
      </header>

      <figure className="hud-frame mt-14">
        <HudCorners />
        <div className="phosphor-edge overflow-hidden rounded-[1.75rem] bg-[#f0f4f7]">
          <Image
            src={CURSOR_BUDDY.image.src}
            alt={CURSOR_BUDDY.image.alt}
            width={CURSOR_BUDDY.image.width}
            height={CURSOR_BUDDY.image.height}
            priority
            sizes="(max-width: 1024px) 100vw, 960px"
            className="h-auto w-full"
          />
        </div>
        <figcaption className="mt-4 text-sm text-muted-foreground">
          Buddy circles the work order it is talking about, draws an arrow to it, and sketches the flow beside your cursor. Synthetic test page.
        </figcaption>
      </figure>

      <section aria-labelledby="highlights-title" className="mt-16">
        <h2 id="highlights-title" className="font-display text-2xl font-semibold tracking-tight">What it does</h2>
        <dl className="mt-8 grid gap-x-10 gap-y-8 sm:grid-cols-2">
          {CURSOR_BUDDY.highlights.map((item) => (
            <div key={item.title} className="border-t border-border pt-5">
              <dt className="font-medium text-foreground">{item.title}</dt>
              <dd className="mt-2 leading-7 text-muted-foreground">{item.detail}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="gallery-title" className="mt-16">
        <h2 id="gallery-title" className="font-display text-2xl font-semibold tracking-tight">A closer look</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-[1.6fr_1fr]">
          {CURSOR_BUDDY.gallery.map((shot, index) => (
            <figure key={shot.src} className={index === 2 ? "md:col-span-2 md:mx-auto md:max-w-3xl" : undefined}>
              <div className="overflow-hidden rounded-2xl border border-border bg-muted">
                <Image
                  src={shot.src}
                  alt={shot.alt}
                  width={shot.width}
                  height={shot.height}
                  sizes={index === 2 ? "(max-width: 1024px) 100vw, 960px" : "(max-width: 768px) 100vw, 50vw"}
                  className="h-auto w-full"
                />
              </div>
              <figcaption className="mt-3 text-sm text-muted-foreground">{shot.caption}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section aria-labelledby="control-title" className="mt-16 rounded-2xl border border-border/60 bg-secondary/20 p-6 sm:p-8">
        <h2 id="control-title" className="font-display text-2xl font-semibold tracking-tight">You decide how much it may do.</h2>
        <p className="mt-3 max-w-2xl leading-7 text-muted-foreground">
          Esc stops it at any time, and it never types into password fields. Pick one of four access levels:
        </p>
        <dl className="mt-6 space-y-4">
          {ACCESS_LEVELS.map(([name, detail]) => (
            <div key={name} className="grid gap-1 sm:grid-cols-[11rem_1fr] sm:gap-4">
              <dt className="font-medium">{name}</dt>
              <dd className="leading-7 text-muted-foreground">{detail}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="mt-16 grid gap-12 md:grid-cols-2">
        <section aria-labelledby="requirements-title">
          <h2 id="requirements-title" className="font-display text-xl font-semibold">What you need</h2>
          <ul className="mt-4 list-disc space-y-3 pl-5 leading-7 text-muted-foreground">
            {CURSOR_BUDDY.requirements.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p className="mt-4 text-sm leading-6 text-muted-foreground">
            The installer is not code-signed yet, so Windows may show a SmartScreen prompt. Choose More info, then Run anyway.
          </p>
        </section>
        <section aria-labelledby="privacy-title">
          <h2 id="privacy-title" className="font-display text-xl font-semibold">Your voice stays on your PC.</h2>
          <p className="mt-4 leading-7 text-muted-foreground">
            Speech recognition and the voice run locally on your GPU. Insights are counts and timings, never what you said. Buddy talks to OpenAI&rsquo;s Codex CLI with the ChatGPT sign-in you already have and refuses to fall back to API-key billing.
          </p>
          <p className="mt-4 text-sm leading-6 text-muted-foreground">
            The source code is private. Installers and release notes are public on GitHub.
          </p>
        </section>
      </div>
    </article>
  );
}
