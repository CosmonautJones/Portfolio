import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { SELECTED_PROJECT_STORIES } from "@/lib/selected-project-stories";
import { AnimateOnScroll } from "@/components/ui/animate-on-scroll";

export function FeaturedProjects({ showArchiveLink = true }: { showArchiveLink?: boolean }) {
  return (
    <section
      id="selected-work"
      aria-labelledby="selected-work-title"
      className="container mx-auto scroll-mt-24 px-6 py-16 sm:py-24"
    >
      <header className="mb-10 flex flex-wrap items-end justify-between gap-6 sm:mb-12">
        <div className="max-w-2xl">
          <p className="label-mono">Selected work</p>
          <h2 id="selected-work-title" className="font-display mt-3 scroll-mt-24 text-3xl font-extrabold uppercase tracking-tight text-foreground sm:text-5xl">
            Three project stories
          </h2>
          <span className="tri-stripe mt-5" data-draw aria-hidden="true" />
          <p className="mt-5 text-base leading-relaxed text-muted-foreground">
            What I built, what you can check, and where each one honestly stands.
          </p>
        </div>
        {showArchiveLink && (
          // eslint-disable-next-line @next/next/no-html-link-for-pages -- Native navigation lands on the destination section after the streamed page arrives.
          <a href="/work#collection" className="btn-outline">
            All projects
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        )}
      </header>

      <ol aria-label="Selected project stories" className="grid gap-6 sm:gap-8">
        {SELECTED_PROJECT_STORIES.map((story, index) => (
          <li key={story.id}>
            <AnimateOnScroll>
              <article
                aria-labelledby={`story-${story.id}`}
                data-accent={story.accent}
                className="panel grid gap-8 p-6 sm:p-9 lg:grid-cols-[minmax(16rem,0.85fr)_1.6fr] lg:gap-12"
              >
                <span className="panel-bar" aria-hidden="true" />
                <div className="flex flex-col">
                  <div className="flex items-baseline gap-4">
                    <span
                      className="font-display text-5xl font-extrabold leading-none text-[var(--panel-accent)] sm:text-6xl"
                      style={{ fontStretch: "118%" }}
                      aria-hidden="true"
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <p className="label-mono">{story.kind}</p>
                  </div>
                  <h3 id={`story-${story.id}`} className="font-display mt-5 scroll-mt-24 text-2xl font-extrabold uppercase tracking-tight text-foreground sm:text-3xl">
                    {story.title}
                  </h3>
                  <p className="label-mono accent-text mt-3 !tracking-[0.12em]">{story.status}</p>
                  <p className="mt-4 text-lg leading-snug text-foreground/90">{story.hook}</p>
                  <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 lg:mt-auto lg:pt-6">
                    <Link href={story.href} className="btn-outline">
                      {story.linkLabel}
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    {story.awardUrl && (
                      <a
                        href={story.awardUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="link-neon inline-flex min-h-11 items-center gap-1.5 text-sm text-muted-foreground"
                      >
                        Verify the team award
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>

                <dl className="grid content-start self-start gap-px border border-border bg-border sm:grid-cols-2">
                  {[
                    ["Problem", story.problem],
                    ["My role", story.role],
                    ["Evidence", story.evidence],
                    ["Scope", story.scope],
                  ].map(([label, detail]) => (
                    <div key={label} className="bg-card p-5">
                      <dt className="label-mono !text-foreground">{label}</dt>
                      <dd className="mt-2 text-sm leading-6 text-muted-foreground">{detail}</dd>
                    </div>
                  ))}
                </dl>
              </article>
            </AnimateOnScroll>
          </li>
        ))}
      </ol>
    </section>
  );
}
