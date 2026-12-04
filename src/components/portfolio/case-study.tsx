import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ExternalLink, Github, Play } from "lucide-react";

export type CaseStudyGalleryItem = {
  src: string;
  caption: string;
  alt: string;
};

export type CaseStudySection = {
  heading: string;
  body: string;
};

type CaseStudyProps = {
  title: string;
  lede: string;
  sections: CaseStudySection[];
  gallery?: CaseStudyGalleryItem[];
  githubUrl?: string;
  /** Opens a playable build; shown as the primary action when present. */
  playUrl?: string;
  playLabel?: string;
  downloadUrl?: string;
  downloadLabel?: string;
  installHint?: string;
  tags?: string[];
  /** The live build's version, e.g. "0.8.0". */
  version?: string;
};

export function CaseStudy({
  title,
  lede,
  sections,
  gallery,
  githubUrl,
  playUrl,
  playLabel = "Play",
  downloadUrl,
  downloadLabel = "Download installer",
  installHint,
  tags,
  version,
}: CaseStudyProps) {
  return (
    <article className="container mx-auto max-w-3xl px-6 py-16 sm:py-24">
      <Link
        href="/work"
        className="mb-10 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to projects
      </Link>

      <header className="mb-12">
        <p className="label-mono">Case study</p>
        <h1 className="display-caps mt-4 text-[clamp(2.2rem,5.5vw,3.75rem)] text-foreground">
          {title}
        </h1>
        <div className="tri-stripe mt-5" data-draw aria-hidden="true" />
        <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{lede}</p>
        {version ? (
          <p className="mt-3 font-mono text-xs text-[var(--signal)]" data-version>
            Version {version}
          </p>
        ) : null}
        {tags && tags.length > 0 ? (
          <ul className="mt-6 flex flex-wrap gap-x-3 gap-y-1" aria-label="Stack">
            {tags.map((tag) => (
              <li
                key={tag}
                className="font-mono text-xs text-muted-foreground"
              >
                {tag}
              </li>
            ))}
          </ul>
        ) : null}
        <div className="mt-8 flex flex-wrap gap-3">
          {playUrl ? (
            <a className="btn-plate" href={playUrl} target="_blank" rel="noopener noreferrer">
                <Play className="h-4 w-4" aria-hidden="true" />
                {playLabel}
              </a>
          ) : null}
          {githubUrl ? (
            <a className={playUrl ? "btn-outline" : "btn-plate"} href={githubUrl} target="_blank" rel="noopener noreferrer">
                <Github className="h-4 w-4" aria-hidden="true" />
                Read code
              </a>
          ) : null}
          {downloadUrl ? (
            <a className="btn-outline" href={downloadUrl} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
                {downloadLabel}
              </a>
          ) : githubUrl && !playUrl ? (
            <a className="btn-outline" href={`${githubUrl}#install`} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
                Install notes
              </a>
          ) : null}
        </div>
      </header>

      {gallery && gallery.length > 0 ? (
        <figure className="mb-14 space-y-6">
          {gallery.map((shot) => (
            <figure key={shot.src} className="overflow-hidden border border-border bg-black">
              <div className="relative aspect-[16/9] w-full">
                <Image
                  src={shot.src}
                  alt={shot.alt}
                  fill
                  className="object-contain"
                  sizes="(max-width: 768px) 100vw, 768px"
                />
              </div>
              <figcaption className="border-t border-border px-4 py-3 font-mono text-xs text-muted-foreground">
                {shot.caption}
              </figcaption>
            </figure>
          ))}
        </figure>
      ) : null}

      <div className="space-y-10">
        {sections.map((section) => (
          <section key={section.heading}>
            <h2 className="label-mono">{section.heading}</h2>
            <p className="mt-3 text-base leading-7 text-foreground/90 whitespace-pre-line">
              {section.body}
            </p>
          </section>
        ))}
      </div>

      {installHint ? (
        <aside className="mt-14 border-l-2 border-[var(--neon-red)] bg-card px-5 py-4">
          <h2 className="label-mono">Install</h2>
          <pre className="mt-3 overflow-x-auto font-mono text-sm text-foreground">
            <code>{installHint}</code>
          </pre>
        </aside>
      ) : null}
    </article>
  );
}
