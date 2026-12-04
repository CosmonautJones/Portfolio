"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AnimateOnScroll } from "@/components/ui/animate-on-scroll";

export function AboutPreview() {
  return (
    <section aria-labelledby="about-preview" className="container mx-auto px-6 py-16 sm:py-24">
      <div className="grid gap-10 pt-2 md:grid-cols-[minmax(10rem,14rem)_1fr] md:gap-16">
        <AnimateOnScroll>
          <h2 id="about-preview" className="label-mono">
            About
          </h2>
          <span className="tri-stripe mt-4" data-draw aria-hidden="true" />
        </AnimateOnScroll>
        <div className="max-w-3xl">
          <AnimateOnScroll delay={0.05}>
            <blockquote className="font-display border-l-2 border-[var(--neon-red)] pl-5 text-2xl font-semibold leading-snug tracking-tight text-foreground sm:pl-7 sm:text-[2.1rem]">
              &ldquo;I like figuring out how a system really works, then making it
              easier for the next person to use, understand, or change.&rdquo;
            </blockquote>
          </AnimateOnScroll>
          <AnimateOnScroll delay={0.1}>
            <p className="mt-6 text-lg leading-relaxed text-muted-foreground">
              Outside work, I’m a dad settling into Michigan, an electronics tinkerer,
              and someone who tends to learn by taking things apart and building them back up.
            </p>
          </AnimateOnScroll>
          <AnimateOnScroll delay={0.15}>
            <Link
              href="/about"
              className="btn-outline mt-8"
            >
              More about me
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </AnimateOnScroll>
        </div>
      </div>
    </section>
  );
}
