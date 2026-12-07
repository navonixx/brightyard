"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";

/** Copies a prompt to the clipboard and announces the result to screen readers. */
export function CopyPrompt({ text, title }: { text: string; title: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
    } catch {
      setState("failed");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 2400);
  };

  return (
    <>
      <button type="button" className="aw-btn is-ghost is-small aw-copy" onClick={copy} aria-label={`Copy prompt: ${title}`}>
        {state === "copied" ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
        {state === "copied" ? "Copied" : state === "failed" ? "Select and copy" : "Copy prompt"}
      </button>
      <span className="aw-sr" role="status" aria-live="polite">
        {state === "copied" ? `Copied “${title}” to the clipboard.` : state === "failed" ? "Copy failed. Select the text and copy it manually." : ""}
      </span>
    </>
  );
}
