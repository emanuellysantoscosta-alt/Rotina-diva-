"use client";

import { GraduationCap, Pencil, Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { uid, useStore, useToday } from "@/lib/store";
import { eventoStatus, STATUS_LABEL, type EventoStatus } from "@/lib/calc";
import { fmtDate, weekdayName } from "@/lib/dates";
import type { Evento, EventoTipo } from "@/lib/types";
import { Badge, Empty, Modal, SectionTitle, Stat } from "./ui";

const TIPOS: EventoTipo[] = ["Prova", "Trabalho", "Seminário", "Relatório Estágio", "Outro"];
const toneOf = { concluido: "green", urgente: "red", atencao: "yellow", tranquilo: "green" } as const;
const BORDER: Record<EventoStatus, string> = {
  concluido: "border-l-stone-300 dark:border-l-stone-600",
  urgente: "border-l-rose-500",
  atencao: "border-l-amber-400",
  tranquilo: "border-l-emerald-500",
};

export default function Provas() {
  const { data, update } = useStore();
  const today = useToday();
  const [form, setForm] = useState<Evento | null>(null);
  const [fStatus, setFStatus] = useState<"" | EventoStatus>("");
  const [fMat, setFMat] = useState("");
  const [showDone, setShowDone] = useState(false);
  const [delId, setDelId] = useState<string | null>(null);

  const materias = useMemo(() => [...new Set(data.eventos.map((e) => e.materia.trim()))].filter(Boolean).sort(), [data.eventos]);

  const rows = data.eventos.map((e) => ({ e, ...eventoStatus(e, today) }));
  const counts = { urgente: 0, atencao: 0, tranquilo: 0, concluido: 0 } as Record<EventoStatus, number>;
  rows.forEach((r) => counts[r.status]++);

  const list = rows
    .filter((r) => (!fStatus || r.status === fStatus) && (!fMat || r.e.materia.trim() === fMat))
    .filter((r) => showDone || fStatus === "concluido" || r.status !== "concluido")
    .sort((a, b) => {
      const ad = a.status === "concluido" ? 1 : 0;
      const bd = b.status === "concluido" ? 1 : 0;
      if (ad !== bd) return ad - bd;
      return ad ? b.dias - a.dias : a.dias - b.dias;
    });

  const save = (ev: Evento) => {
    update((d) => {
      const exists = d.eventos.some((x) => x.id === ev.id);
      return { ...d, eventos: exists ? d.eventos.map((x) => (x.id === ev.id ? ev : x)) : [...d.eventos, ev] };
    });
    setForm(null);
  };

  const toggle = (id: string) => update((d) => ({ ...d, eventos: d.eventos.map((x) => (x.id === id ? { ...x, done: !x.done } : x)) }));

  return (
    <div className="space-y-5">
      <SectionTitle
        icon={<GraduationCap size={22} />}
        personagem="faculdade"
        title="Provas e Entregas"
        sub="Dias restantes e status calculados sozinhos"
        right={<button className="btn-mel" onClick={() => setForm({ id: uid(), date: today, materia: "", tipo: "Prova", desc: "", done: false })}><Plus size={18} /> Novo evento</button>}
      />

      <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
        {(["urgente", "atencao", "tranquilo", "concluido"] as EventoStatus[]).map((s) => (
          <button key={s} onClick={() => setFStatus(fStatus === s ? "" : s)} className={`rounded-xl text-left transition ${fStatus === s ? "ring-2 ring-mel-500" : ""}`}>
            <Stat label={STATUS_LABEL[s]} value={counts[s]} />
          </button>
        ))}
      </div>

      <section className="card">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <select className="field !w-auto !py-2" value={fMat} onChange={(e) => setFMat(e.target.value)} aria-label="Filtrar por matéria">
            <option value="">Todas as matérias</option>
            {materias.map((m) => <option key={m}>{m}</option>)}
          </select>
          <select className="field !w-auto !py-2" value={fStatus} onChange={(e) => setFStatus(e.target.value as EventoStatus | "")} aria-label="Filtrar por status">
            <option value="">Todos os status</option>
            {(Object.keys(STATUS_LABEL) as EventoStatus[]).map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
          </select>
          <label className="ml-auto flex items-center gap-2 text-sm font-bold">
            <input type="checkbox" className="size-5 accent-mel-500" checked={showDone} onChange={(e) => setShowDone(e.target.checked)} /> Mostrar concluídos
          </label>
        </div>

        {list.length === 0 ? (
          <Empty>{counts.concluido && !showDone ? "Nada pendente por aqui. Marque “Mostrar concluídos” para ver o histórico." : "Nenhum evento cadastrado."}</Empty>
        ) : (
          <ul className="space-y-2">
            {list.map(({ e, status, dias }) => (
              <li key={e.id} className={`flex items-center gap-3 rounded-xl border border-l-4 border-mel-100 bg-mel-50/60 p-3 dark:border-noite-3 dark:bg-noite-3/40 ${BORDER[status]} ${status === "concluido" ? "opacity-70" : ""}`}>
                <input type="checkbox" className="size-6 shrink-0 accent-emerald-500" checked={e.done} onChange={() => toggle(e.id)} aria-label="Marcar como concluído" />
                <div className="w-14 shrink-0 text-center">
                  <div className="text-xl font-black leading-none tabular-nums">{status === "concluido" ? "✓" : dias}</div>
                  <div className="text-[10px] font-bold opacity-60">{status === "concluido" ? "" : dias === 0 ? "é hoje!" : dias === 1 ? "dia" : "dias"}</div>
                </div>
                <div className="min-w-0 flex-1">
                  <div className={`font-black ${e.done ? "line-through" : ""}`}>{e.materia}</div>
                  <div className="text-xs font-semibold opacity-70">
                    {fmtDate(e.date)} · {weekdayName(e.date)} · {e.tipo}
                  </div>
                  {e.desc && e.desc !== "-" && <div className="mt-0.5 text-sm">{e.desc}</div>}
                </div>
                <div className="hidden sm:block"><Badge tone={toneOf[status]}>{STATUS_LABEL[status]}</Badge></div>
                <div className="flex shrink-0 flex-col sm:flex-row">
                  <button className="grid size-9 place-items-center rounded-lg hover:bg-mel-100 dark:hover:bg-noite-3" onClick={() => setForm(e)} aria-label="Editar"><Pencil size={16} /></button>
                  <button className="grid size-9 place-items-center rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950" onClick={() => setDelId(e.id)} aria-label="Excluir"><Trash2 size={16} /></button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {form && <EventoForm initial={form} materias={materias} isNew={!data.eventos.some((x) => x.id === form.id)} onClose={() => setForm(null)} onSave={save} />}

      <Modal open={!!delId} onClose={() => setDelId(null)} title="Excluir evento?">
        <div className="grid grid-cols-2 gap-2">
          <button className="btn-ghost" onClick={() => setDelId(null)}>Cancelar</button>
          <button className="btn bg-rose-600 text-white" onClick={() => { update((d) => ({ ...d, eventos: d.eventos.filter((x) => x.id !== delId) })); setDelId(null); }}>Excluir</button>
        </div>
      </Modal>
    </div>
  );
}

function EventoForm({ initial, materias, isNew, onClose, onSave }: { initial: Evento; materias: string[]; isNew: boolean; onClose: () => void; onSave: (e: Evento) => void }) {
  const [e, setE] = useState(initial);
  const set = <K extends keyof Evento>(k: K, v: Evento[K]) => setE((x) => ({ ...x, [k]: v }));
  return (
    <Modal open onClose={onClose} title={isNew ? "Novo evento" : "Editar evento"}>
      <form className="space-y-4" onSubmit={(ev) => { ev.preventDefault(); onSave({ ...e, materia: e.materia.trim(), desc: e.desc.trim() }); }}>
        <div>
          <label className="label" htmlFor="ed">Data</label>
          <input id="ed" type="date" className="field" value={e.date} onChange={(x) => set("date", x.target.value)} required />
        </div>
        <div>
          <label className="label" htmlFor="em">Matéria</label>
          <input id="em" list="materias" className="field" value={e.materia} onChange={(x) => set("materia", x.target.value)} required placeholder="Ex.: DIREITO CIVIL" />
          <datalist id="materias">{materias.map((m) => <option key={m} value={m} />)}</datalist>
        </div>
        <div>
          <span className="label">Tipo</span>
          <div className="flex flex-wrap gap-2">
            {TIPOS.map((t) => (
              <button type="button" key={t} onClick={() => set("tipo", t)} className={`min-h-10 rounded-full px-3 text-sm font-bold ${e.tipo === t ? "bg-sky-500 text-white" : "bg-white dark:bg-noite-3"}`}>{t}</button>
            ))}
          </div>
        </div>
        <div>
          <label className="label" htmlFor="eo">Descrição / observações</label>
          <textarea id="eo" className="field h-20" value={e.desc} onChange={(x) => set("desc", x.target.value)} />
        </div>
        <label className="flex items-center gap-2 text-sm font-bold">
          <input type="checkbox" className="size-5 accent-emerald-500" checked={e.done} onChange={(x) => set("done", x.target.checked)} /> Já concluído
        </label>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className="btn-ghost" onClick={onClose}>Cancelar</button>
          <button type="submit" className="btn-mel">Salvar</button>
        </div>
      </form>
    </Modal>
  );
}
