"use client";

import { CalendarDays, Clock, Pencil, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { uid, useStore, useToday } from "@/lib/store";
import { CATEGORIES, DEFAULT_GRADE, PRESETS, guessCategory } from "@/lib/defaults";
import { DIAS_GRADE, DIAS_GRADE_CURTO, gradeIndex, timeToMin } from "@/lib/dates";
import type { Category, Cell, Slot } from "@/lib/types";
import { CAT_STYLE, Modal, SectionTitle, Segmented } from "./ui";
import { slotLabel } from "./TodayBlocks";
import { gradeVisivel } from "@/lib/ferias";
import FeriasControl from "./Ferias";

type View = "lista" | "tabela";

export default function Grade() {
  const { data, update, baseline } = useStore();
  const today = useToday();
  const todayIdx = gradeIndex(today);
  const [view, setView] = useState<View>("lista");
  const [day, setDay] = useState(todayIdx);
  const [editCell, setEditCell] = useState<{ slotId: string; day: number } | null>(null);
  const [editSlot, setEditSlot] = useState<Slot | "new" | null>(null);

  useEffect(() => {
    // Tabela por padrão em telas largas
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (window.matchMedia("(min-width: 900px)").matches) setView("tabela");
  }, []);

  const grade = [...gradeVisivel(data, today)].sort((a, b) => timeToMin(a.start) - timeToMin(b.start));

  const saveCell = (slotId: string, days: number[], cell: Cell) =>
    update((d) => ({
      ...d,
      grade: d.grade.map((s) => (s.id !== slotId ? s : { ...s, cells: s.cells.map((c, i) => (days.includes(i) ? { ...cell } : c)) })),
    }));

  return (
    <div>
      <SectionTitle
        icon={<CalendarDays size={22} />}
        title="Grade Semanal"
        sub="Toque em qualquer bloco para editar"
        right={<Segmented<View> value={view} onChange={setView} options={[{ id: "lista", label: "Por dia" }, { id: "tabela", label: "Semana" }]} />}
      />

      <div className="mb-4"><FeriasControl compact /></div>

      <Legend />

      {view === "lista" ? (
        <>
          <div className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1">
            {DIAS_GRADE_CURTO.map((d, i) => (
              <button
                key={d}
                onClick={() => setDay(i)}
                className={`relative min-h-11 min-w-14 shrink-0 rounded-xl px-3 text-sm font-black transition ${day === i ? "bg-mel-500 text-cafe shadow-sm" : "bg-white text-cafe-2 dark:bg-noite-2 dark:text-mel-100"}`}
              >
                {d}
                {i === todayIdx && <span className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-rose-500" aria-label="hoje" />}
              </button>
            ))}
          </div>
          <div className="card">
            <h2 className="mb-3 font-black">
              {DIAS_GRADE[day]} {day === todayIdx && <span className="ml-1 rounded-full bg-mel-200 px-2 py-0.5 text-xs dark:bg-mel-700/40">hoje</span>}
            </h2>
            <ol className="space-y-2">
              {grade.map((s) => {
                const c = s.cells[day];
                return (
                  <li key={s.id} className="flex gap-2">
                    <button onClick={() => setEditSlot(s)} className="w-24 shrink-0 rounded-xl bg-mel-50 p-2 text-left text-sm font-black tabular-nums leading-tight dark:bg-noite-3/60" aria-label={`Editar horário ${slotLabel(s)}`}>
                      {s.start}
                      <div className="text-xs font-bold opacity-60">{s.end ? `até ${s.end}` : "em diante"}</div>
                    </button>
                    <button onClick={() => setEditCell({ slotId: s.id, day })} className={`flex min-h-12 flex-1 items-center justify-between gap-2 rounded-xl border p-3 text-left font-bold ${CAT_STYLE[c.cat].cell}`}>
                      <span>{c.text || "—"}</span>
                      <Pencil size={14} className="shrink-0 opacity-40" />
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        </>
      ) : (
        <div className="card overflow-x-auto p-0">
          <table className="w-full min-w-[860px] border-separate border-spacing-1.5 p-1.5 text-sm">
            <thead>
              <tr>
                <th className="w-28 p-2 text-left text-xs font-black">HORÁRIO</th>
                {DIAS_GRADE_CURTO.map((d, i) => (
                  <th key={d} className={`rounded-xl p-2 text-center font-black ${i === todayIdx ? "bg-mel-500 text-cafe" : "bg-mel-100 dark:bg-noite-3"}`}>
                    {d}
                    {i === todayIdx && <div className="text-[10px]">HOJE</div>}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {grade.map((s) => (
                <tr key={s.id}>
                  <td>
                    <button onClick={() => setEditSlot(s)} className="w-full rounded-xl bg-mel-50 p-2 text-left font-black tabular-nums hover:bg-mel-100 dark:bg-noite-3/60" title="Editar faixa de horário">
                      {s.start}
                      <div className="text-xs font-bold opacity-60">{s.end ? `até ${s.end}` : "em diante"}</div>
                    </button>
                  </td>
                  {s.cells.map((c, i) => (
                    <td key={i} className="align-stretch">
                      <button
                        onClick={() => setEditCell({ slotId: s.id, day: i })}
                        className={`h-full min-h-14 w-full rounded-xl border p-2 text-center text-xs font-bold leading-snug transition hover:brightness-95 ${CAT_STYLE[c.cat].cell} ${i === todayIdx ? "ring-2 ring-mel-400" : ""}`}
                      >
                        {c.text || "—"}
                      </button>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        <button className="btn-mel" onClick={() => setEditSlot("new")}><Plus size={18} /> Nova faixa de horário</button>
        <RestoreGrade onRestore={() => update((d) => ({ ...d, grade: (baseline?.grade ?? DEFAULT_GRADE).map((s) => ({ ...s, cells: s.cells.map((x) => ({ ...x })) })) }))} />
      </div>

      {editCell && (
        <CellEditor
          slot={data.grade.find((s) => s.id === editCell.slotId)!}
          day={editCell.day}
          onClose={() => setEditCell(null)}
          onSave={(days, cell) => {
            saveCell(editCell.slotId, days, cell);
            setEditCell(null);
          }}
        />
      )}

      {editSlot && (
        <SlotEditor
          slot={editSlot === "new" ? null : editSlot}
          onClose={() => setEditSlot(null)}
          onSave={(start, end) => {
            update((d) => {
              if (editSlot === "new") {
                const blank: Cell = { text: "Livre", cat: "livre" };
                return { ...d, grade: [...d.grade, { id: uid(), start, end, cells: Array.from({ length: 7 }, () => ({ ...blank })) }] };
              }
              return { ...d, grade: d.grade.map((s) => (s.id === editSlot.id ? { ...s, start, end } : s)) };
            });
            setEditSlot(null);
          }}
          onDelete={
            editSlot === "new"
              ? undefined
              : () => {
                  update((d) => ({ ...d, grade: d.grade.filter((s) => s.id !== editSlot.id) }));
                  setEditSlot(null);
                }
          }
        />
      )}
    </div>
  );
}

function Legend() {
  const items: { cat: Category; label: string }[] = [
    { cat: "faculdade", label: "Faculdade" },
    { cat: "npj", label: "NPJ" },
    { cat: "trabalho", label: "Trabalho" },
    { cat: "treino", label: "Treino" },
    { cat: "livre", label: "Livre" },
  ];
  return (
    <div className="mb-4 flex flex-wrap gap-2">
      {items.map((x) => (
        <span key={x.cat} className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${CAT_STYLE[x.cat].chip}`}>
          <span className={`size-2 rounded-full ${CAT_STYLE[x.cat].dot}`} /> {x.label}
        </span>
      ))}
    </div>
  );
}

function RestoreGrade({ onRestore }: { onRestore: () => void }) {
  const [ask, setAsk] = useState(false);
  return ask ? (
    <span className="inline-flex gap-2">
      <button className="btn-ghost" onClick={() => setAsk(false)}>Cancelar</button>
      <button className="btn bg-rose-600 text-white" onClick={() => { onRestore(); setAsk(false); }}>Restaurar grade original</button>
    </span>
  ) : (
    <button className="btn-ghost" onClick={() => setAsk(true)}>Restaurar grade original</button>
  );
}

function CellEditor({ slot, day, onClose, onSave }: { slot: Slot; day: number; onClose: () => void; onSave: (days: number[], cell: Cell) => void }) {
  const cur = slot.cells[day];
  const [text, setText] = useState(cur.text);
  const [cat, setCat] = useState<Category>(cur.cat);
  const [scope, setScope] = useState<"dia" | "uteis" | "todos">("dia");

  const pick = (v: string) => {
    const p = PRESETS.find((x) => x.text === v);
    if (p) {
      setText(p.text);
      setCat(p.cat);
    }
  };

  const days = scope === "dia" ? [day] : scope === "uteis" ? [0, 1, 2, 3, 4] : [0, 1, 2, 3, 4, 5, 6];

  return (
    <Modal open onClose={onClose} title={`${DIAS_GRADE[day]} · ${slotLabel(slot)}`}>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          onSave(days, { text: text.trim() || "-", cat });
        }}
      >
        <div>
          <label className="label" htmlFor="preset">Escolher da lista</label>
          <select id="preset" className="field" value={PRESETS.some((p) => p.text === text) ? text : ""} onChange={(e) => pick(e.target.value)}>
            <option value="">— texto livre —</option>
            {PRESETS.map((p) => (
              <option key={p.text} value={p.text}>{p.text}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="txt">Atividade (texto livre)</label>
          <input
            id="txt"
            className="field"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setCat(guessCategory(e.target.value));
            }}
            placeholder="Ex.: Estudar Processo Civil"
          />
        </div>
        <div>
          <span className="label">Categoria (cor)</span>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <button
                type="button"
                key={c.id}
                onClick={() => setCat(c.id)}
                className={`inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 text-sm font-bold ${CAT_STYLE[c.id].chip} ${cat === c.id ? "ring-2 ring-mel-500" : "opacity-70"}`}
              >
                <span className={`size-2.5 rounded-full ${CAT_STYLE[c.id].dot}`} /> {c.label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <span className="label">Aplicar em</span>
          <Segmented
            value={scope}
            onChange={setScope}
            options={[
              { id: "dia", label: `Só ${DIAS_GRADE_CURTO[day]}` },
              { id: "uteis", label: "Seg a Sex" },
              { id: "todos", label: "Todos" },
            ]}
          />
        </div>
        <div className={`rounded-xl border p-3 text-center font-bold ${CAT_STYLE[cat].cell}`}>{text || "—"}</div>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className="btn-ghost" onClick={onClose}>Cancelar</button>
          <button type="submit" className="btn-mel">Salvar</button>
        </div>
      </form>
    </Modal>
  );
}

function SlotEditor({ slot, onClose, onSave, onDelete }: { slot: Slot | null; onClose: () => void; onSave: (start: string, end: string) => void; onDelete?: () => void }) {
  const [start, setStart] = useState(slot?.start ?? "08:00");
  const [end, setEnd] = useState(slot?.end ?? "09:00");
  const [open, setOpen] = useState(slot ? slot.end === "" : false);
  const [ask, setAsk] = useState(false);
  return (
    <Modal open onClose={onClose} title={slot ? "Editar faixa de horário" : "Nova faixa de horário"}>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          onSave(start, open ? "" : end);
        }}
      >
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="ini"><Clock size={12} className="inline" /> Início</label>
            <input id="ini" type="time" className="field" value={start} onChange={(e) => setStart(e.target.value)} required />
          </div>
          <div>
            <label className="label" htmlFor="fim">Fim</label>
            <input id="fim" type="time" className="field" value={end} onChange={(e) => setEnd(e.target.value)} disabled={open} required={!open} />
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm font-bold">
          <input type="checkbox" className="size-5 accent-mel-500" checked={open} onChange={(e) => setOpen(e.target.checked)} /> “em diante” (sem horário de fim)
        </label>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className="btn-ghost" onClick={onClose}>Cancelar</button>
          <button type="submit" className="btn-mel">Salvar</button>
        </div>
        {onDelete &&
          (ask ? (
            <button type="button" className="btn w-full bg-rose-600 text-white" onClick={onDelete}>Confirmar: apagar esta faixa (todos os dias)</button>
          ) : (
            <button type="button" className="btn w-full text-rose-700 dark:text-rose-300" onClick={() => setAsk(true)}><Trash2 size={16} /> Apagar faixa</button>
          ))}
      </form>
    </Modal>
  );
}
