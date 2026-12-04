import Image from "next/image";
import Link from "next/link";
import { ArrowDownRight, Download, Mail } from "lucide-react";
import { PROJECTS, SITE_CONFIG } from "@/lib/constants";
import { siteVersionLabel } from "@/lib/site-version";

/** Ypsilanti, Michigan, to two decimal places. */
const COORDINATES = "42.24° N 83.61° W";

export function HeroSection() {
  return (
    <section aria-label="Hero" className="hero blueprint-grid">
      <div className="hero-layout container mx-auto px-6 pb-14 pt-0 sm:pb-20 md:pt-14">
        <figure className="hero-portrait">
          <Image
            src="/images/travis-jones.webp"
            alt="Travis Jones seated in a plaid shirt"
            fill
            priority
            sizes="(max-width: 767px) 100vw, (max-width: 1279px) 45vw, 560px"
            className="object-cover object-[50%_18%] md:object-[50%_0%]"
          />
          <figcaption className="hero-portrait-meta">
            <span>{SITE_CONFIG.location}</span>
            <span>{COORDINATES}</span>
          </figcaption>
        </figure>

        <div className="hero-intro">
          <p className="label-mono">{SITE_CONFIG.title}</p>
          <h1 className="hero-name display-caps mt-4 text-foreground">
            <span className="block">Travis</span> <span className="block">Jones</span>
          </h1>
          <span className="tri-stripe mt-6" aria-hidden="true" />
        </div>

        <div className="hero-copy mt-7">
          <p data-testid="hero-lede" className="max-w-2xl text-pretty text-lg leading-relaxed text-foreground/80 sm:text-xl">
            Eight years building and supporting manufacturing ERP at Global Shop Solutions.
            My strongest production work is in COBOL and VB.NET, with a focus on preserving
            business rules through legacy modernization and practical AI tooling.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="#selected-work" className="btn-plate">
              Selected work<ArrowDownRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <a href="/resume/Travis-Jones-Resume.pdf" download aria-label="Download resume PDF" className="btn-outline">
              <Download className="h-4 w-4" aria-hidden="true" />Resume PDF
            </a>
            <a href={`mailto:${SITE_CONFIG.email}`} className="link-neon inline-flex min-h-12 items-center gap-2 px-2 text-sm font-semibold text-foreground">
              <Mail className="h-4 w-4" aria-hidden="true" />Email me
            </a>
          </div>
          <dl className="telemetry mt-10" aria-label="Status">
            <div>
              <dt>Status</dt>
              <dd className="font-sans text-[var(--signal)]">{SITE_CONFIG.availability}</dd>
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
