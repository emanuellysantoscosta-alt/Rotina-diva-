"use client";

import { X } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import type { Category } from "@/lib/types";

export const CAT_STYLE: Record<Category, { cell: string; dot: string; chip: string }> = {
  faculdade: {
    cell: "bg-sky-100 text-sky-900 border-sky-200 dark:bg-sky-950/60 dark:text-sky-100 dark:border-sky-900",
    dot: "bg-sky-500",
    chip: "bg-sky-100 text-sky-800 dark:bg-sky-900/60 dark:text-sky-100",
  },
  npj: {
    cell: "bg-violet-100 text-violet-900 border-violet-200 dark:bg-violet-950/60 dark:text-violet-100 dark:border-violet-900",
    dot: "bg-violet-500",
    chip: "bg-violet-100 text-violet-800 dark:bg-violet-900/60 dark:text-violet-100",
  },
  trabalho: {
    cell: "bg-orange-100 text-orange-900 border-orange-200 dark:bg-orange-950/60 dark:text-orange-100 dark:border-orange-900",
    dot: "bg-orange-500",
    chip: "bg-orange-100 text-orange-800 dark:bg-orange-900/60 dark:text-orange-100",
  },
  treino: {
    cell: "bg-emerald-100 text-emerald-900 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-100 dark:border-emerald-900",
    dot: "bg-emerald-500",
    chip: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-100",
  },
  livre: {
    cell: "bg-stone-100 text-stone-600 border-stone-200 dark:bg-stone-800/60 dark:text-stone-300 dark:border-stone-700",
    dot: "bg-stone-400",
    chip: "bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-200",
  },
  outro: {
    cell: "bg-mel-100 text-cafe border-mel-200 dark:bg-noite-3 dark:text-mel-100 dark:border-noite-3",
    dot: "bg-mel-500",
    chip: "bg-mel-100 text-cafe dark:bg-noite-3 dark:text-mel-100",
  },
};

type Tone = "green" | "red" | "yellow" | "gray" | "mel" | "violet" | "blue";
const TONE: Record<Tone, string> = {
  green: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200",
  red: "bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-200",
  yellow: "bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200",
  gray: "bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-300",
  mel: "bg-mel-200 text-cafe dark:bg-mel-700/40 dark:text-mel-100",
  violet: "bg-violet-100 text-violet-800 dark:bg-violet-900/50 dark:text-violet-200",
  blue: "bg-sky-100 text-sky-800 dark:bg-sky-900/50 dark:text-sky-200",
};

export function Badge({ tone = "gray", children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-bold ${TONE[tone]}`}>
      {children}
    </span>
  );
}

export function Progress({ value, tone = "mel" }: { value: number; tone?: "mel" | "violet" | "green" }) {
  const bar = tone === "violet" ? "bg-violet-500" : tone === "green" ? "bg-emerald-500" : "bg-mel-500";
  return (
    <div className="h-3 w-full overflow-hidden rounded-full bg-mel-100 dark:bg-noite-3" role="progressbar" aria-valuenow={Math.round(value * 100)} aria-valuemin={0} aria-valuemax={100}>
      <div className={`h-full rounded-full ${bar} transition-[width] duration-500`} style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%` }} />
    </div>
  );
}

export function SectionTitle({ icon, title, sub, right }: { icon: ReactNode; title: string; sub?: string; right?: ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
      <div className="flex items-center gap-3">
        <div className="grid size-11 place-items-center rounded-2xl bg-mel-500 text-cafe shadow-sm">{icon}</div>
        <div>
          <h1 className="text-2xl font-black leading-tight">{title}</h1>
          {sub && <p className="text-sm text-cafe-2/80 dark:text-mel-200/80">{sub}</p>}
        </div>
      </div>
      {right}
    </div>
  );
}

export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-cafe/40 backdrop-blur-sm sm:items-center" onClick={onClose}>
      <div
        className="max-h-[90dvh] w-full overflow-y-auto rounded-t-3xl bg-mel-50 p-5 shadow-2xl sm:max-w-lg sm:rounded-3xl dark:bg-noite-2"
        style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 1.25rem)" }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-black">{title}</h2>
          <button className="grid size-10 place-items-center rounded-full hover:bg-mel-100 dark:hover:bg-noite-3" onClick={onClose} aria-label="Fechar">
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Segmented<T extends string>({ value, options, onChange }: { value: T; options: { id: T; label: ReactNode }[]; onChange: (v: T) => void }) {
  return (
    <div className="inline-flex rounded-xl bg-mel-100 p-1 dark:bg-noite-3">
      {options.map((o) => (
        <button
          key={o.id}
          onClick={() => onChange(o.id)}
          className={`min-h-9 rounded-lg px-3 text-sm font-bold transition ${value === o.id ? "bg-white text-cafe shadow-sm dark:bg-noite-2 dark:text-mel-100" : "text-cafe-2/70 dark:text-mel-200/70"}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="rounded-xl border border-dashed border-mel-300 p-6 text-center text-sm text-cafe-2/70 dark:border-noite-3 dark:text-mel-200/70">{children}</p>;
}

export function Stat({ label, value, sub }: { label: string; value: ReactNode; sub?: ReactNode }) {
  return (
    <div className="rounded-xl bg-mel-50 p-3 dark:bg-noite-3/60">
      <div className="text-xs font-bold text-cafe-2/70 dark:text-mel-200/70">{label}</div>
      <div className="text-2xl font-black tabular-nums">{value}</div>
      {sub && <div className="text-xs text-cafe-2/70 dark:text-mel-200/70">{sub}</div>}
    </div>
  );
}
