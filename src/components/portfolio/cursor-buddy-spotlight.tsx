import Image from "next/image";
import Link from "next/link";
import { ArrowDownToLine, ArrowRight } from "lucide-react";
import { CURSOR_BUDDY } from "@/lib/cursor-buddy";
import { AnimateOnScroll } from "@/components/ui/animate-on-scroll";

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
      <AnimateOnScroll>
        <div data-accent="blue" className="panel panel--live grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <span className="panel-bar" aria-hidden="true" />
          <div className="flex flex-col p-6 sm:p-9">
            <p className="label-mono">
              <span className="accent-text">Featured build</span> · {CURSOR_BUDDY.platform} · v{CURSOR_BUDDY.version}
            </p>
            <Heading
              id="cursor-buddy-title"
              className="font-display mt-4 text-3xl font-extrabold uppercase tracking-tight text-foreground sm:text-5xl"
            >
              {CURSOR_BUDDY.title}
            </Heading>
            <p className="mt-3 text-lg font-medium text-foreground/90">{CURSOR_BUDDY.tagline}</p>
            <p className="mt-3 leading-relaxed text-muted-foreground">{CURSOR_BUDDY.summary}</p>

            <ul className="mt-6 space-y-3" aria-label="Cursor Buddy highlights">
              {SPOTLIGHT_POINTS.map((i) => {
                const point = CURSOR_BUDDY.highlights[i];
                return (
                  <li key={point.title} className="grid grid-cols-[auto_1fr] gap-3 text-sm leading-6">
                    <span className="mt-[0.7rem] h-[2px] w-4 bg-[var(--panel-accent)]" aria-hidden="true" />
                    <span>
                      <span className="font-semibold text-foreground">{point.title}.</span>{" "}
                      <span className="text-muted-foreground">{point.detail}</span>
                    </span>
                  </li>
                );
              })}
            </ul>

            <div className="mt-8 flex flex-wrap items-center gap-3 md:mt-auto md:pt-8">
              <a href={CURSOR_BUDDY.downloadUrl} target="_blank" rel="noopener noreferrer" className="btn-plate">
                <ArrowDownToLine className="h-4 w-4" aria-hidden="true" />
                Download for Windows
              </a>
              <Link href={CURSOR_BUDDY.pagePath} className="btn-outline">
                How it works
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <figure className="flex flex-col border-t border-border md:border-l md:border-t-0">
            <div className="relative aspect-[16/9] w-full flex-1 bg-[#f0f4f7] md:aspect-auto md:min-h-[22rem]">
              <Image
                src={CURSOR_BUDDY.image.src}
                alt={CURSOR_BUDDY.image.alt}
                fill
                sizes="(max-width: 767px) 100vw, 60vw"
                className="object-cover object-left-top"
              />
            </div>
            <figcaption className="border-t border-border px-5 py-3 font-mono text-xs text-muted-foreground">
              Shown on a synthetic test page
            </figcaption>
          </figure>
        </div>
      </AnimateOnScroll>
    </section>
  );
}
