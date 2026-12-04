import Image from "next/image";
import Link from "next/link";
import { ArrowDownToLine, ArrowRight } from "lucide-react";
import { CURSOR_BUDDY } from "@/lib/cursor-buddy";
import { HudCorners } from "@/components/ui/hud-corners";

const SPOTLIGHT_POINTS = [0, 1, 2] as const;

/** The pinned build: Cursor Buddy, shown right after the hero and atop the projects page. */
export function CursorBuddySpotlight({ headingLevel = 2 }: { headingLevel?: 2 | 3 }) {
  const Heading = headingLevel === 2 ? "h2" : "h3";

  return (
    <section
      id="cursor-buddy"
      aria-labelledby="cursor-buddy-title"
      className="container mx-auto scroll-mt-24 px-6 py-10 sm:py-14"
    >
      <div className="hud-frame">
        <HudCorners />
        <div className="phosphor-edge grid overflow-hidden rounded-[1.75rem] bg-card md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
          <div className="flex flex-col p-6 sm:p-9">
            <p className="flex items-center gap-2.5 text-sm text-muted-foreground">
              <span className="inline-block h-2 w-2 rounded-full bg-phosphor" aria-hidden="true" />
              Featured build · {CURSOR_BUDDY.platform}
            </p>
            <Heading
              id="cursor-buddy-title"
              className="font-display mt-4 text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
            >
              {CURSOR_BUDDY.title}
            </Heading>
            <p className="mt-2 text-lg font-medium text-foreground/90">{CURSOR_BUDDY.tagline}</p>
            <p className="mt-3 leading-relaxed text-muted-foreground">{CURSOR_BUDDY.summary}</p>

            <ul className="mt-6 space-y-3" aria-label="Cursor Buddy highlights">
              {SPOTLIGHT_POINTS.map((i) => {
                const point = CURSOR_BUDDY.highlights[i];
                return (
                  <li key={point.title} className="grid grid-cols-[auto_1fr] gap-3 text-sm leading-6">
                    <span className="mt-2 h-px w-4 bg-phosphor" aria-hidden="true" />
                    <span>
                      <span className="font-medium text-foreground">{point.title}.</span>{" "}
                      <span className="text-muted-foreground">{point.detail}</span>
                    </span>
                  </li>
                );
              })}
            </ul>

            <div className="mt-8 flex flex-wrap items-center gap-3 md:mt-auto md:pt-8">
              <a
                href={CURSOR_BUDDY.downloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-foreground px-5 text-sm font-semibold text-background transition-colors hover:bg-foreground/85"
              >
                <ArrowDownToLine className="h-4 w-4" aria-hidden="true" />
                Download for Windows
              </a>
              <Link
                href={CURSOR_BUDDY.pagePath}
                className="link-phosphor inline-flex min-h-11 items-center gap-1.5 px-2 text-sm font-semibold text-foreground"
              >
                How it works
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <figure className="relative border-t border-border md:border-l md:border-t-0">
            <div className="relative aspect-[16/9] h-full w-full bg-[#f0f4f7]">
              <Image
                src={CURSOR_BUDDY.image.src}
                alt={CURSOR_BUDDY.image.alt}
                fill
                sizes="(max-width: 767px) 100vw, 55vw"
                className="object-cover object-left-top"
              />
            </div>
            <figcaption className="absolute bottom-3 left-3 rounded-full bg-background/85 px-3 py-1.5 font-mono text-xs text-muted-foreground backdrop-blur">
              Synthetic test page
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
