import Image from "next/image";
import Link from "next/link";
import { ArrowDownRight, Download, Mail } from "lucide-react";
import { SITE_CONFIG } from "@/lib/constants";

export function HeroSection() {
  return (
    <section aria-label="Hero" className="hero">
      <div className="hero-layout container mx-auto px-6 py-10 sm:py-16">
        <div className="hero-intro">
          <p className="text-sm font-medium leading-relaxed text-muted-foreground">{SITE_CONFIG.title}</p>
          <h1 className="hero-name font-display mt-4 text-foreground">Travis Jones</h1>
        </div>
        <figure className="hero-portrait">
          <Image
            src="/images/travis-jones.webp"
            alt="Travis Jones seated in a plaid shirt"
            fill
            priority
            sizes="(max-width: 767px) calc(100vw - 48px), (max-width: 1279px) 40vw, 460px"
            className="object-cover object-[50%_30%]"
          />
          <figcaption className="absolute bottom-4 left-4 right-4 flex items-center gap-2.5 rounded-2xl bg-[#e4ece8] px-4 py-3 text-sm font-medium text-[#0e1514] sm:bottom-5 sm:left-5 sm:right-auto">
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
            <a href={`mailto:${SITE_CONFIG.email}`} className="inline-flex min-h-12 items-center gap-2 px-3 text-sm font-semibold text-foreground underline decoration-[var(--rule-strong)] underline-offset-4 hover:decoration-[var(--signal)]">
              <Mail className="h-4 w-4" aria-hidden="true" />Email me
            </a>
          </div>
          <p className="mt-6 flex items-center gap-2.5 text-sm text-muted-foreground">
            <span className="signal-lamp shrink-0" aria-hidden="true" />{SITE_CONFIG.availability}
          </p>
        </div>
      </div>
    </section>
  );
}
