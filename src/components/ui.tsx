"use client";

import { X } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import type { Category } from "@/lib/types";

export const CAT_STYLE: Record<Category, { cell: string; dot: string; chip: string }> = {
  faculdade: {
    cell: "bg-[#efe0ec] text-[#5b3556] border-[#e2c9dd] dark:bg-[#3a2436] dark:text-[#f1dcec] dark:border-[#4d3048]",
    dot: "bg-[#b17aa7]",
    chip: "bg-[#efe0ec] text-[#5b3556] dark:bg-[#3a2436] dark:text-[#f1dcec]",
  },
  npj: {
    cell: "bg-[#e6e0f1] text-[#463a66] border-[#d6cdea] dark:bg-[#2c2640] dark:text-[#e4def3] dark:border-[#3d3456]",
    dot: "bg-[#9384c0]",
    chip: "bg-[#e6e0f1] text-[#463a66] dark:bg-[#2c2640] dark:text-[#e4def3]",
  },
  trabalho: {
    cell: "bg-[#f8e2d7] text-[#6e3b2a] border-[#efcfbf] dark:bg-[#3d2620] dark:text-[#f6dfd4] dark:border-[#553429]",
    dot: "bg-[#d99a7e]",
    chip: "bg-[#f8e2d7] text-[#6e3b2a] dark:bg-[#3d2620] dark:text-[#f6dfd4]",
  },
  treino: {
    cell: "bg-[#e4ebdf] text-[#3d5240] border-[#d3decc] dark:bg-[#24302a] dark:text-[#dfe9dc] dark:border-[#33443a]",
    dot: "bg-[#8fa889]",
    chip: "bg-[#e4ebdf] text-[#3d5240] dark:bg-[#24302a] dark:text-[#dfe9dc]",
  },
  livre: {
    cell: "bg-[#f4eeec] text-[#7a6a6c] border-[#e9dfdd] dark:bg-stone-800/60 dark:text-stone-300 dark:border-stone-700",
    dot: "bg-[#c9b8b8]",
    chip: "bg-[#f4eeec] text-[#6b5b5d] dark:bg-stone-800 dark:text-stone-200",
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

/**
 * Desenhos da Manú (em public/personagens). Para trocar ou acrescentar uma versão,
 * salve o arquivo .webp lá e aponte aqui (ex.: cuidados: "toalha.webp").
 */
export const PERSONAGENS = {
  painel: "vestido.webp",
  faculdade: "faculdade-marvel.webp",
  npj: "faculdade.webp",
  cuidados: "toalha.webp",
  treino: "academia.webp",
} as const satisfies Record<string, string | null>;
export type PersonagemId = keyof typeof PERSONAGENS;

export function Personagem({ id, className = "" }: { id: PersonagemId; className?: string }) {
  const file = PERSONAGENS[id];
  if (!file) return null;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/personagens/${file}`} alt="" aria-hidden className={`pointer-events-none select-none object-contain drop-shadow-sm ${className}`} />;
}

export function SectionTitle({ icon, title, sub, right, personagem }: { icon: ReactNode; title: string; sub?: string; right?: ReactNode; personagem?: PersonagemId }) {
  const temArte = !!(personagem && PERSONAGENS[personagem]);
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
      <div className="flex items-center gap-3">
        {temArte ? <Personagem id={personagem!} className="-my-2 h-20 w-auto" /> : <div className="grid size-11 place-items-center rounded-2xl bg-mel-300 text-cafe shadow-sm">{icon}</div>}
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
