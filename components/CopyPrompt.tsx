"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { copyText } from "@/lib/copy";
import { PROMPTS } from "@/lib/prompts";

export default function CopyPrompt({ id, className }: { id: string; className?: string }) {
  const router = useRouter();
  const [done, setDone] = useState(false);
  const copy = async () => {
    // where copying is blocked, take people to the text instead
    if (!(await copyText(PROMPTS[id]))) return router.push(`/projects?p=${id}#prompt`);
    setDone(true);
    setTimeout(() => setDone(false), 2400);
  };
  return (
    <button type="button" onClick={copy} className={className}>
      <span aria-live="polite">{done ? "Copied" : "Copy the prompt"}</span>
    </button>
  );
}
