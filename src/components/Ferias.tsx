"use client";

import { useState } from "react";
import { useStore, useToday } from "@/lib/store";
import { emFerias } from "@/lib/ferias";
import { fmtDate } from "@/lib/dates";

/** Liga/desliga o modo férias da faculdade (esconde faculdade e NPJ). */
export default function FeriasControl({ compact = false }: { compact?: boolean }) {
  const { data, update } = useStore();
  const today = useToday();
  const ativo = emFerias(data, today);
  const [ate, setAte] = useState(data.ferias.ate);

  const ligar = () => update((d) => ({ ...d, ferias: { ativo: true, ate } }));
  const desligar = () => update((d) => ({ ...d, ferias: { ativo: false, ate: "" } }));

  if (ativo) {
    return (
      <div className="card flex flex-wrap items-center justify-between gap-3 border-sky-200 bg-sky-50 dark:border-sky-900 dark:bg-sky-950/40">
        <div>
          <div className="font-black">🏖️ Modo férias ligado</div>
          <div className="text-sm">
            Faculdade e NPJ estão escondidos{data.ferias.ate ? ` até ${fmtDate(data.ferias.ate)}` : " até você desligar"}.
          </div>
        </div>
        <button className="btn-ghost" onClick={desligar}>Voltar às aulas</button>
      </div>
    );
  }
  if (compact) return null;
  return (
    <div className="card space-y-3">
      <div className="font-black">🏖️ Modo férias da faculdade</div>
      <p className="text-sm text-cafe-2/80 dark:text-mel-200/80">
        Esconde a faculdade e o NPJ da grade e do painel. Trabalho, treino e cuidados continuam iguais.
      </p>
      <div>
        <label className="label" htmlFor="ferias-ate">Volto às aulas em (opcional)</label>
        <input id="ferias-ate" type="date" className="field" value={ate} min={today} onChange={(e) => setAte(e.target.value)} />
      </div>
      <button className="btn-mel w-full" onClick={ligar}>Entrar de férias 🏖️</button>
    </div>
  );
}
