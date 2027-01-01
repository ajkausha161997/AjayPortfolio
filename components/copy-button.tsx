"use client";
import { Check, Copy } from "lucide-react";
import { useEffect, useState } from "react";

export function CopyButton({ text, label }: { text: string; label: string }) {
  const [state, setState] = useState<"" | "Copied" | "Copy failed">("");
  useEffect(() => { if (!state) return; const t = setTimeout(() => setState(""), 2200); return () => clearTimeout(t); }, [state]);
  const copy = async () => { try { await navigator.clipboard.writeText(text); setState("Copied"); } catch { setState("Copy failed"); } };
  return (
    <button type="button" className="ct-copy" onClick={copy} aria-label={label}>
      {state === "Copied" ? <Check size={18} aria-hidden /> : <Copy size={18} aria-hidden />}<span role="status">{state}</span>
    </button>
  );
}
