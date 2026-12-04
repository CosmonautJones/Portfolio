import Image from "next/image";
import Link from "next/link";
import { ArrowDownRight, Download, Mail } from "lucide-react";
import { PROJECTS, SITE_CONFIG } from "@/lib/constants";
import { siteVersionLabel } from "@/lib/site-version";
import { HudCorners } from "@/components/ui/hud-corners";

/** Ypsilanti, Michigan, to two decimal places. */
const COORDINATES = "42.24° N 83.61° W";

export function HeroSection() {
  return (
    <section aria-label="Hero" className="hero blueprint-grid">
      <div className="hero-layout container mx-auto px-6 py-10 sm:py-16">
        <div className="hero-intro">
          <a
            href="#cursor-buddy"
            className="mb-6 inline-flex min-h-9 items-center gap-2 rounded-full border border-[color-mix(in_srgb,var(--phosphor),transparent_60%)] bg-card/70 px-3.5 text-xs font-medium text-foreground transition-colors hover:border-[var(--phosphor)]"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-phosphor" aria-hidden="true" />
            New build: Cursor Buddy for Windows
            <ArrowDownRight className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
          </a>
          <p className="text-sm font-medium leading-relaxed text-muted-foreground">{SITE_CONFIG.title}</p>
          <h1 className="hero-name font-display mt-4 text-foreground">Travis Jones</h1>
        </div>
        <figure className="hero-portrait hud-frame hud-frame--inset">
          <HudCorners />
          <Image
            src="/images/travis-jones.webp"
            alt="Travis Jones seated in a plaid shirt"
            fill
            priority
            sizes="(max-width: 767px) calc(100vw - 48px), (max-width: 1279px) 40vw, 460px"
            className="object-cover object-[50%_30%]"
          />
          <figcaption className="absolute bottom-4 left-4 right-4 flex items-center gap-2.5 rounded-2xl bg-[#e6efec] px-4 py-3 text-sm font-medium text-[#0b1416] sm:bottom-5 sm:left-5 sm:right-auto">
            <span className="h-2 w-2 shrink-0 rounded-full bg-[#8f5205]" aria-hidden="true" />
            {SITE_CONFIG.location}
          </figcaption>
        </figure>
        <div className="hero-copy">
          <p data-testid="hero-lede" className="max-w-2xl text-pretty text-lg leading-relaxed text-muted-foreground sm:text-xl">
            Eight years building and supporting manufacturing ERP at Global Shop Solutions.
            My strongest production work is in COBOL and VB.NET, with a focus on preserving
            business rules through legacy modernization and practical AI tooling.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link href="#selected-work" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-foreground px-5 text-sm font-semibold text-background transition-opacity hover:opacity-85">
              Selected work<ArrowDownRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <a href="/resume/Travis-Jones-Resume.pdf" download className="inline-flex min-h-12 items-center gap-2 rounded-full border border-[var(--rule-strong)] px-5 text-sm font-semibold text-foreground transition-colors hover:bg-secondary">
              <Download className="h-4 w-4" aria-hidden="true" />Download resume PDF
            </a>
            <a href={`mailto:${SITE_CONFIG.email}`} className="inline-flex min-h-12 items-center gap-2 px-3 text-sm font-semibold text-foreground underline decoration-[var(--rule-strong)] underline-offset-4 hover:decoration-[var(--phosphor)]">
              <Mail className="h-4 w-4" aria-hidden="true" />Email me
            </a>
          </div>
          <dl className="telemetry mt-8 border-t border-border pt-5" aria-label="Status">
            <div>
              <dt>Status</dt>
              <dd className="flex items-center gap-2 font-sans text-sm">
                <span className="signal-lamp shrink-0" aria-hidden="true" />{SITE_CONFIG.availability}
              </dd>
            </div>
            <div>
              <dt>Base</dt>
              <dd>{COORDINATES}</dd>
            </div>
            <div>
              <dt>Projects</dt>
              <dd>{PROJECTS.length} on this site</dd>
            </div>
            <div>
              <dt>Build</dt>
              <dd>{siteVersionLabel()}</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
