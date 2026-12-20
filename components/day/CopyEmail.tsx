"use client";

import { useState } from "react";

const EMAIL = "namanb454@gmail.com";

export default function CopyEmail() {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
    } catch {}
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="mt-5 flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={copy}
        aria-label={`Copy email address ${EMAIL}`}
        className="inline-flex h-11 items-center gap-3 rounded-[10px] border border-[var(--line)] bg-[var(--tile)] px-4 text-[15px] transition-colors hover:border-[var(--line-strong)]"
      >
        {EMAIL}
        <span aria-hidden="true" className="text-[var(--subtle)]">
          {copied ? (
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
          ) : (
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="12" height="12" rx="2" /><path d="M5 15V5a2 2 0 0 1 2-2h10" /></svg>
          )}
        </span>
      </button>
      <a href={`mailto:${EMAIL}`} className="ul text-[14px] text-[var(--subtle)] hover:text-[var(--fg)]">
        or write to me
      </a>
      <span className="sr-only" aria-live="polite">
        {copied ? "Email address copied" : ""}
      </span>
    </div>
  );
}
