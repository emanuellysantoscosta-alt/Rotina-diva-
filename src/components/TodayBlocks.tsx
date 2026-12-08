"use client";

import type { Slot } from "@/lib/types";
import { timeToMin } from "@/lib/dates";
import { CAT_STYLE } from "./ui";
import { useEffect, useState } from "react";

function useNowMin() {
  const [m, setM] = useState<number | null>(null);
  useEffect(() => {
    const calc = () => {
      const d = new Date();
      setM(d.getHours() * 60 + d.getMinutes());
    };
    calc();
    const id = setInterval(calc, 60_000);
    return () => clearInterval(id);
  }, []);
  return m;
}

export function slotLabel(s: Slot) {
  return s.end ? `${s.start} - ${s.end}` : `${s.start} em diante`;
}

export function isNow(s: Slot, now: number | null, next?: Slot) {
  if (now == null) return false;
  const a = timeToMin(s.start);
  const b = s.end ? timeToMin(s.end) : next ? timeToMin(next.start) : 24 * 60;
  return now >= a && now < (b <= a ? 24 * 60 : b);
}

export default function TodayBlocks({ grade, dayIdx, highlightNow = true }: { grade: Slot[]; dayIdx: number; highlightNow?: boolean }) {
  const now = useNowMin();
  const sorted = [...grade].sort((a, b) => timeToMin(a.start) - timeToMin(b.start));
  return (
    <ol className="space-y-2">
      {sorted.map((s, i) => {
        const cell = s.cells[dayIdx];
        if (!cell) return null;
        const active = highlightNow && isNow(s, now, sorted[i + 1]);
        const st = CAT_STYLE[cell.cat];
        return (
          <li key={s.id} className={`flex items-stretch gap-3 rounded-xl border p-2.5 ${st.cell} ${active ? "ring-2 ring-mel-500 ring-offset-2 ring-offset-white dark:ring-offset-noite-2" : ""}`}>
            <div className="w-24 shrink-0 text-sm font-black tabular-nums leading-tight">
              {s.start}
              <div className="text-xs font-bold opacity-70">{s.end ? `até ${s.end}` : "em diante"}</div>
            </div>
            <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
              <span className="font-bold">{cell.text || "—"}</span>
              {active && <span className="shrink-0 rounded-full bg-mel-500 px-2 py-0.5 text-[11px] font-black text-cafe">AGORA</span>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
