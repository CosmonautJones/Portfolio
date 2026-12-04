"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Check, Copy } from "lucide-react";
import { SITE_CONFIG } from "@/lib/constants";

export function ContactBand() {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(SITE_CONFIG.email);
      setCopied(true);
    } catch (error) {
      console.error("Copying the email address failed", error);
      toast.error("Could not copy the email address.", {
        description: `Select it and copy it by hand: ${SITE_CONFIG.email}`,
      });
    }
  }

  return (
    <section aria-labelledby="contact-band" className="container mx-auto px-6 pb-24 pt-8">
      <div data-accent="red" className="panel panel--live p-6 sm:p-10">
        <span className="panel-bar" aria-hidden="true" />
        <p className="label-mono">
          <span className="text-[var(--signal)]">{SITE_CONFIG.availability}</span>
        </p>
        <h2 id="contact-band" className="font-display mt-4 max-w-3xl text-2xl font-extrabold uppercase tracking-tight text-foreground sm:text-4xl">
          Hiring for software engineering or modernization? Let’s talk.
        </h2>
        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3">
          <a
            href={`mailto:${SITE_CONFIG.email}`}
            className="break-all font-mono text-base text-foreground underline decoration-[var(--neon-blue)] decoration-2 underline-offset-[6px] transition-colors hover:text-[var(--neon-blue)] sm:text-lg"
          >
            {SITE_CONFIG.email}
          </a>
          <button
            type="button"
            onClick={copyEmail}
            aria-label={copied ? "Email address copied" : "Copy email address"}
            className="inline-flex min-h-11 items-center gap-1.5 border border-border px-3 text-sm text-muted-foreground transition-colors hover:border-[var(--neon-blue)] hover:text-foreground"
          >
            {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
            {copied ? "Copied" : "Copy"}
          </button>
          <Link
            href="/resume"
            className="btn-outline"
          >
            Read the resume
          </Link>
        </div>
      </div>
    </section>
  );
}
