"use client";

import { Dumbbell, Minus, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { uid, useStore, useToday } from "@/lib/store";
import { treinoPorSemana, treinoSemana } from "@/lib/calc";
import { DIAS_GRADE_CURTO, addDays, fmtDate, fmtShort, gradeIndex, isoWeek, weekdayName } from "@/lib/dates";
import type { Atividade, TreinoEntry } from "@/lib/types";
import { Badge, Empty, Modal, Progress, SectionTitle } from "./ui";

const ATIVIDADES: Atividade[] = ["Jiu-jitsu", "Academia", "Jiu-jitsu + Academia", "Caminhada leve"];
const EMOJI: Record<Atividade, string> = { "Jiu-jitsu": "🥋", Academia: "🏋️", "Jiu-jitsu + Academia": "🔥", "Caminhada leve": "🚶" };

export default function Treino() {
  const { data, update } = useStore();
  const today = useToday();
  const tr = treinoSemana(data, today);
  const semanas = treinoPorSemana(data);
  const [form, setForm] = useState<TreinoEntry | null>(null);
  const [delId, setDelId] = useState<string | null>(null);
  const hoje = data.treinos.find((t) => t.date === today);

  const upsert = (e: TreinoEntry) =>
    update((d) => {
      const exists = d.treinos.some((x) => x.id === e.id);
      return { ...d, treinos: exists ? d.treinos.map((x) => (x.id === e.id ? e : x)) : [...d.treinos, e] };
    });

  const checkin = (a: Atividade) => {
    if (hoje) upsert({ ...hoje, atividade: a, cumpriu: true });
    else upsert({ id: uid(), date: today, atividade: a, obs: "", cumpriu: true });
  };

  return (
    <div className="space-y-5">
      <SectionTitle icon={<Dumbbell size={22} />} title="Treino" sub="Jiu-jitsu e academia, meta de seg a sex" />

      <section className="card">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-black">✅ Check-in de hoje <span className="font-semibold opacity-60">· {weekdayName(today)}, {fmtShort(today)}</span></h2>
          {hoje?.cumpriu && <Badge tone="green">{EMOJI[hoje.atividade]} {hoje.atividade}</Badge>}
        </div>
        <div className="grid grid-cols-3 gap-2">
          {(["Jiu-jitsu", "Academia", "Jiu-jitsu + Academia"] as Atividade[]).map((a) => {
            const on = hoje?.cumpriu && hoje.atividade === a;
            return (
              <button key={a} onClick={() => checkin(a)} className={`flex min-h-20 flex-col items-center justify-center gap-1 rounded-2xl border-2 text-sm font-black transition active:scale-95 ${on ? "border-emerald-500 bg-emerald-500 text-white" : "border-mel-200 bg-mel-50 hover:border-emerald-400 dark:border-noite-3 dark:bg-noite-3/50"}`}>
                <span className="text-2xl">{EMOJI[a]}</span>
                {a === "Jiu-jitsu + Academia" ? "Ambos" : a}
              </button>
            );
          })}
        </div>
        <div className="mt-2 flex flex-wrap gap-2 text-sm">
          <button className="font-bold text-mel-700 underline-offset-2 hover:underline dark:text-mel-400" onClick={() => checkin("Caminhada leve")}>🚶 Caminhada leve</button>
          {hoje && <button className="font-bold text-rose-600 hover:underline" onClick={() => update((d) => ({ ...d, treinos: d.treinos.filter((x) => x.id !== hoje.id) }))}>Desfazer check-in</button>}
        </div>
      </section>

      <section className="card">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-black">Semana {tr.semana}</h2>
          {tr.bateu ? <Badge tone="green">✅ Meta batida!</Badge> : <Badge tone="red">❌ Ainda não</Badge>}
        </div>
        <div className="mb-1 flex justify-between text-sm font-bold">
          <span>{tr.feitos} de {data.treinoMeta} dias</span>
          <span>faltam {tr.faltam}</span>
        </div>
        <Progress value={data.treinoMeta ? tr.feitos / data.treinoMeta : 0} tone="green" />
        <div className="mt-3 grid grid-cols-5 gap-1.5">
          {[0, 1, 2, 3, 4].map((i) => {
            const iso = addDays(tr.monday, i);
            const ok = tr.dias.includes(iso);
            return (
              <div key={i} className={`rounded-xl p-2 text-center ${ok ? "bg-emerald-500 text-white" : "bg-mel-50 dark:bg-noite-3/60"} ${iso === today ? "ring-2 ring-mel-500" : ""}`}>
                <div className="text-xs font-bold">{DIAS_GRADE_CURTO[i]}</div>
                <div className="text-[11px] opacity-70">{fmtShort(iso)}</div>
              </div>
            );
          })}
        </div>
        <div className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-mel-50 p-3 dark:bg-noite-3/60">
          <span className="text-sm font-bold">Meta semanal (dias seg-sex)</span>
          <div className="flex items-center gap-2">
            <button className="grid size-10 place-items-center rounded-lg bg-white dark:bg-noite-2" onClick={() => update((d) => ({ ...d, treinoMeta: Math.max(1, d.treinoMeta - 1) }))} aria-label="Diminuir meta"><Minus size={16} /></button>
            <span className="w-6 text-center text-xl font-black tabular-nums">{data.treinoMeta}</span>
            <button className="grid size-10 place-items-center rounded-lg bg-white dark:bg-noite-2" onClick={() => update((d) => ({ ...d, treinoMeta: Math.min(5, d.treinoMeta + 1) }))} aria-label="Aumentar meta"><Plus size={16} /></button>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-black">Histórico por semana</h2>
          <button className="btn-ghost !min-h-10" onClick={() => setForm({ id: uid(), date: today, atividade: "Jiu-jitsu", obs: "", cumpriu: true })}><Plus size={16} /> Registro completo</button>
        </div>
        {semanas.length === 0 ? (
          <Empty>Nenhum treino registrado ainda. Faça o check-in de hoje ali em cima. 🐾</Empty>
        ) : (
          <div className="space-y-3">
            {semanas.map((s) => (
              <details key={s.monday} open={s.monday === tr.monday} className="rounded-xl border border-mel-100 dark:border-noite-3">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-2 p-3">
                  <span className="font-black">Semana {s.semana} <span className="text-xs font-semibold opacity-60">{fmtShort(s.monday)} a {fmtShort(addDays(s.monday, 6))}</span></span>
                  <span className="flex items-center gap-2">
                    <span className="text-sm font-bold tabular-nums">{s.feitos}/{data.treinoMeta}</span>
                    {s.bateu ? <Badge tone="green">✅ Meta</Badge> : <Badge tone="gray">—</Badge>}
                  </span>
                </summary>
                <ul className="divide-y divide-mel-100 border-t border-mel-100 dark:divide-noite-3 dark:border-noite-3">
                  {s.items.map((t) => (
                    <li key={t.id} className="flex items-center gap-3 px-3 py-2">
                      <span className="text-xl">{EMOJI[t.atividade]}</span>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-bold">{weekdayName(t.date)}, {fmtDate(t.date)} · {t.atividade}</div>
                        {t.obs && <div className="truncate text-xs opacity-70">{t.obs}</div>}
                      </div>
                      {t.cumpriu ? (gradeIndex(t.date) <= 4 ? <Badge tone="green">✅</Badge> : <Badge tone="gray">fim de semana</Badge>) : <Badge tone="red">Não</Badge>}
                      <button className="grid size-9 place-items-center rounded-lg hover:bg-mel-100 dark:hover:bg-noite-3" onClick={() => setForm(t)} aria-label="Editar"><Pencil size={15} /></button>
                      <button className="grid size-9 place-items-center rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950" onClick={() => setDelId(t.id)} aria-label="Excluir"><Trash2 size={15} /></button>
                    </li>
                  ))}
                </ul>
              </details>
            ))}
          </div>
        )}
      </section>

      {form && <TreinoForm initial={form} isNew={!data.treinos.some((x) => x.id === form.id)} onClose={() => setForm(null)} onSave={(e) => { upsert(e); setForm(null); }} />}

      <Modal open={!!delId} onClose={() => setDelId(null)} title="Excluir registro de treino?">
        <div className="grid grid-cols-2 gap-2">
          <button className="btn-ghost" onClick={() => setDelId(null)}>Cancelar</button>
          <button className="btn bg-rose-600 text-white" onClick={() => { update((d) => ({ ...d, treinos: d.treinos.filter((x) => x.id !== delId) })); setDelId(null); }}>Excluir</button>
        </div>
      </Modal>
    </div>
  );
}

function TreinoForm({ initial, isNew, onClose, onSave }: { initial: TreinoEntry; isNew: boolean; onClose: () => void; onSave: (e: TreinoEntry) => void }) {
  const [e, setE] = useState(initial);
  const set = <K extends keyof TreinoEntry>(k: K, v: TreinoEntry[K]) => setE((x) => ({ ...x, [k]: v }));
  return (
    <Modal open onClose={onClose} title={isNew ? "Registrar treino" : "Editar treino"}>
      <form className="space-y-4" onSubmit={(ev) => { ev.preventDefault(); onSave({ ...e, obs: e.obs.trim() }); }}>
        <div>
          <label className="label" htmlFor="td">Data</label>
          <input id="td" type="date" className="field" value={e.date} onChange={(x) => set("date", x.target.value)} required />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <span className="label">Dia da semana</span>
            <div className="field bg-mel-50 dark:bg-noite-3">{weekdayName(e.date)}</div>
          </div>
          <div>
            <span className="label">Nº da semana</span>
            <div className="field bg-mel-50 dark:bg-noite-3">{e.date ? isoWeek(e.date) : "—"}</div>
          </div>
        </div>
        <div>
          <span className="label">Atividade</span>
          <div className="grid grid-cols-2 gap-2">
            {ATIVIDADES.map((a) => (
              <button type="button" key={a} onClick={() => set("atividade", a)} className={`min-h-11 rounded-xl text-sm font-bold ${e.atividade === a ? "bg-emerald-500 text-white" : "bg-white dark:bg-noite-3"}`}>{EMOJI[a]} {a}</button>
            ))}
          </div>
        </div>
        <div>
          <label className="label" htmlFor="tobs">Observação</label>
          <input id="tobs" className="field" value={e.obs} onChange={(x) => set("obs", x.target.value)} placeholder="Ex.: treino de guarda, perna" />
        </div>
        <div className="flex items-center justify-between rounded-xl bg-mel-50 p-3 dark:bg-noite-3/60">
          <span className="font-bold">Cumpriu?</span>
          <button type="button" role="switch" aria-checked={e.cumpriu} onClick={() => set("cumpriu", !e.cumpriu)} className={`relative h-8 w-14 rounded-full transition ${e.cumpriu ? "bg-emerald-500" : "bg-stone-300 dark:bg-stone-600"}`}>
            <span className={`absolute top-1 size-6 rounded-full bg-white shadow transition-all ${e.cumpriu ? "left-7" : "left-1"}`} />
            <span className="sr-only">{e.cumpriu ? "Sim" : "Não"}</span>
          </button>
        </div>
        {e.date && gradeIndex(e.date) > 4 && <p className="text-xs font-semibold opacity-70">Fim de semana fica no histórico, mas não conta para a meta (seg-sex).</p>}
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className="btn-ghost" onClick={onClose}>Cancelar</button>
          <button type="submit" className="btn-mel">Salvar</button>
        </div>
      </form>
    </Modal>
  );
}
