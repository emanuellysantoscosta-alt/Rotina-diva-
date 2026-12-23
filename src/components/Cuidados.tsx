"use client";

import { CalendarPlus, Check, ChevronDown, Heart, Pencil, Plus, Stethoscope, Trash2 } from "lucide-react";
import { useState } from "react";
import { uid, useStore, useToday } from "@/lib/store";
import { DIAS_GRADE_CURTO, addDays, diffDays, fmtDate, fmtShort, gradeIndex, todayISO, weekdayName } from "@/lib/dates";
import { ESPECIALIDADES, TIPO_INFO, caiNoDia, consultasOrdenadas, feito, habitosDoDia, periodoTexto, porPeriodo, proximaData, sequencia, toggleCheck } from "@/lib/cuidados";
import type { Consulta, Habito, HabitoTipo } from "@/lib/types";
import { Badge, Empty, Modal } from "./ui";

const TIPO_COR: Record<HabitoTipo, string> = {
  remedio: "border-pink-300 bg-pink-100 dark:border-pink-800 dark:bg-pink-900/40",
  skincare: "border-pink-100 bg-white dark:border-pink-950 dark:bg-pink-950/30",
  cabelo: "border-rose-100 bg-white dark:border-rose-950 dark:bg-rose-950/30",
  outro: "border-pink-100 bg-white dark:border-pink-950 dark:bg-pink-950/30",
};

export default function Cuidados() {
  const { data, update } = useStore();
  const today = useToday();
  const hoje = habitosDoDia(data, today);
  const feitos = hoje.filter((h) => feito(data, today, h.id)).length;
  const [aberto, setAberto] = useState<string | null>(null);
  const [habForm, setHabForm] = useState<Habito | null>(null);
  const [conForm, setConForm] = useState<Consulta | null>(null);
  const [del, setDel] = useState<{ kind: "h" | "c"; id: string } | null>(null);
  const cons = consultasOrdenadas(data, today);
  const remedios = data.cuidados.habitos.filter((h) => h.ativo && h.tipo === "remedio");
  const ultimos7 = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));

  const toggle = (iso: string, id: string) => update((d) => toggleCheck(d, iso, id));

  const saveHab = (h: Habito) => {
    update((d) => {
      const exists = d.cuidados.habitos.some((x) => x.id === h.id);
      const habitos = exists ? d.cuidados.habitos.map((x) => (x.id === h.id ? h : x)) : [...d.cuidados.habitos, h];
      return { ...d, cuidados: { ...d.cuidados, habitos } };
    });
    setHabForm(null);
  };
  const saveCon = (c: Consulta) => {
    update((d) => {
      const exists = d.cuidados.consultas.some((x) => x.id === c.id);
      const consultas = exists ? d.cuidados.consultas.map((x) => (x.id === c.id ? c : x)) : [...d.cuidados.consultas, c];
      return { ...d, cuidados: { ...d.cuidados, consultas } };
    });
    setConForm(null);
  };
  const novaConsulta = (): Consulta => ({ id: uid(), date: "", hora: "", especialidade: "", local: "", obs: "", done: false });

  return (
    <div className="space-y-5">
      <div className="mb-4 flex items-center gap-3">
        <div className="grid size-11 place-items-center rounded-2xl bg-pink-300 text-pink-950 shadow-sm"><Heart size={22} /></div>
        <div>
          <h1 className="text-2xl font-black leading-tight text-pink-900 dark:text-pink-200">Cuidados 🎀</h1>
          <p className="text-sm text-pink-800/80 dark:text-pink-200/80">Remédio, skincare, cabelo e consultas</p>
        </div>
      </div>

      {/* HOJE */}
      <section className="card-rosa">
        <div className="mb-2 flex items-center justify-between gap-2">
          <h2 className="font-black">Hoje · {weekdayName(today)}, {fmtShort(today)}</h2>
          <span className="text-sm font-bold tabular-nums">{feitos}/{hoje.length}</span>
        </div>
        <div className="h-3 w-full overflow-hidden rounded-full bg-pink-100 dark:bg-pink-950">
          <div className="h-full rounded-full bg-pink-400 transition-[width] duration-500" style={{ width: `${hoje.length ? (feitos / hoje.length) * 100 : 0}%` }} />
        </div>
        {hoje.length === 0 && <div className="mt-4"><Empty>Nada programado para hoje. 🌙</Empty></div>}
        {porPeriodo(hoje).map((g) => (
        <div key={g.id} className="mt-4">
        <h3 className="mb-2 text-xs font-black uppercase tracking-wider text-pink-700 dark:text-pink-300">{g.titulo}</h3>
        <ul className="space-y-2">
          {g.habitos.map((h) => {
            const ok = feito(data, today, h.id);
            const passos = h.passos.split("\n").map((x) => x.trim()).filter(Boolean);
            return (
              <li key={h.id} className={`rounded-2xl border p-2 ${TIPO_COR[h.tipo]}`}>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => toggle(today, h.id)}
                    className={`grid size-12 shrink-0 place-items-center rounded-xl border-2 text-xl transition active:scale-90 ${ok ? "border-pink-400 bg-pink-400 text-white" : "border-pink-200 bg-white dark:border-pink-900 dark:bg-noite-2"}`}
                    aria-label={ok ? `Desmarcar ${h.nome}` : `Marcar ${h.nome} como feito`}
                    aria-pressed={ok}
                  >
                    {ok ? <Check size={24} strokeWidth={3} /> : TIPO_INFO[h.tipo].emoji}
                  </button>
                  <button className="min-w-0 flex-1 text-left" onClick={() => setAberto(aberto === h.id ? null : h.id)}>
                    <div className={`font-black ${ok ? "line-through opacity-60" : ""}`}>{h.nome}</div>
                    <div className="text-xs font-semibold opacity-70">
                      {h.horario && `${h.horario} · `}
                      {h.tipo === "remedio" ? (ok ? "tomado ✅" : "ainda não tomei") : passos.length ? `${passos.length} passos` : TIPO_INFO[h.tipo].label}
                    </div>
                  </button>
                  {passos.length > 0 && (
                    <button onClick={() => setAberto(aberto === h.id ? null : h.id)} className="grid size-10 place-items-center rounded-lg" aria-label="Ver passos">
                      <ChevronDown size={18} className={`transition ${aberto === h.id ? "rotate-180" : ""}`} />
                    </button>
                  )}
                </div>
                {aberto === h.id && passos.length > 0 && (
                  <ol className="mt-2 ml-[3.75rem] list-decimal space-y-0.5 pl-4 text-sm">
                    {passos.map((p, i) => <li key={i}>{p}</li>)}
                  </ol>
                )}
              </li>
            );
          })}
        </ul>
        </div>
        ))}
      </section>

      {/* REMÉDIO */}
      {remedios.map((h) => {
        const seq = sequencia(data, h, today);
        return (
          <section key={h.id} className="card-rosa">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-black">💊 {h.nome}</h2>
              <Badge tone={seq > 0 ? "green" : "gray"}>{seq} {seq === 1 ? "dia seguido" : "dias seguidos"}</Badge>
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {ultimos7.map((iso) => {
                const ok = feito(data, iso, h.id);
                return (
                  <button key={iso} onClick={() => toggle(iso, h.id)} className={`rounded-xl p-1.5 text-center ${ok ? "bg-pink-400 text-white" : "bg-white dark:bg-pink-950/40"} ${iso === today ? "ring-2 ring-pink-400" : ""}`} aria-label={`${weekdayName(iso)} ${fmtShort(iso)}: ${ok ? "tomado" : "não tomado"}`}>
                    <div className="text-[11px] font-bold">{DIAS_GRADE_CURTO[gradeIndex(iso)]}</div>
                    <div className="text-sm">{ok ? "✓" : "·"}</div>
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-xs opacity-70">Esqueceu de marcar? Toque no dia para corrigir.</p>
          </section>
        );
      })}

      {/* CONSULTAS */}
      <section className="card-rosa">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 font-black"><Stethoscope size={18} /> Consultas</h2>
          <button className="btn-rosa !min-h-10" onClick={() => setConForm(novaConsulta())}><Plus size={16} /> Nova</button>
        </div>
        {cons.aMarcar.length + cons.proximas.length + cons.passadas.length === 0 && <Empty>Nenhuma consulta ainda. Adicione as que precisa marcar, mesmo sem data.</Empty>}
        {cons.proximas.length > 0 && (
          <div className="mb-3">
            <div className="label">Marcadas</div>
            <ul className="space-y-2">
              {cons.proximas.map((c) => {
                const dias = diffDays(today, c.date);
                return (
                  <ConsultaRow key={c.id} c={c} onEdit={() => setConForm(c)} onDel={() => setDel({ kind: "c", id: c.id })} onDone={() => saveCon({ ...c, done: !c.done })}
                    meta={`${fmtDate(c.date)} · ${weekdayName(c.date)}${c.hora ? ` · ${c.hora}` : ""}`}
                    badge={<Badge tone={dias <= 3 ? "red" : dias <= 7 ? "yellow" : "green"}>{dias === 0 ? "hoje!" : dias === 1 ? "amanhã" : `em ${dias} dias`}</Badge>} />
                );
              })}
            </ul>
          </div>
        )}
        {cons.aMarcar.length > 0 && (
          <div className="mb-3">
            <div className="label">Preciso marcar</div>
            <ul className="space-y-2">
              {cons.aMarcar.map((c) => (
                <ConsultaRow key={c.id} c={c} onEdit={() => setConForm(c)} onDel={() => setDel({ kind: "c", id: c.id })} onDone={() => saveCon({ ...c, done: !c.done })}
                  meta="sem data ainda" badge={<button className="inline-flex items-center gap-1 rounded-full bg-pink-300 px-2.5 py-1 text-xs font-black text-pink-950" onClick={() => setConForm(c)}><CalendarPlus size={13} /> Marquei!</button>} />
              ))}
            </ul>
          </div>
        )}
        {cons.passadas.length > 0 && (
          <details>
            <summary className="cursor-pointer text-sm font-bold">Histórico ({cons.passadas.length})</summary>
            <ul className="mt-2 space-y-2">
              {cons.passadas.map((c) => (
                <ConsultaRow key={c.id} c={c} onEdit={() => setConForm(c)} onDel={() => setDel({ kind: "c", id: c.id })} onDone={() => saveCon({ ...c, done: !c.done })}
                  meta={c.date ? fmtDate(c.date) : "sem data"} badge={c.done ? <Badge tone="green">✅ Feita</Badge> : <Badge tone="yellow">Já passou?</Badge>} />
              ))}
            </ul>
          </details>
        )}
      </section>

      {/* PRODUTOS E LEMBRETES */}
      <Notas />

      {/* ROTINAS */}
      <section className="card-rosa">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="font-black">Minhas rotinas</h2>
          <button className="btn-ghost !min-h-10" onClick={() => setHabForm({ id: uid(), nome: "", tipo: "skincare", dias: [0, 1, 2, 3, 4, 5, 6], horario: "", passos: "", ativo: true })}><Plus size={16} /> Nova rotina</button>
        </div>
        <ul className="divide-y divide-pink-100 dark:divide-pink-950">
          {data.cuidados.habitos.map((h) => {
            const terminou = !!h.ate && h.ate < today;
            const periodo = periodoTexto(h, fmtShort);
            return (
            <li key={h.id} className={`flex items-center gap-3 py-2.5 ${h.ativo && !terminou ? "" : "opacity-50"}`}>
              <span className="text-xl">{TIPO_INFO[h.tipo].emoji}</span>
              <div className="min-w-0 flex-1">
                <div className="truncate font-bold">{h.nome}</div>
                <div className="flex gap-0.5 text-[10px] font-bold">
                  {DIAS_GRADE_CURTO.map((d, i) => (
                    <span key={d} className={`rounded px-1 ${h.dias.includes(i) ? "bg-pink-200 dark:bg-pink-800/60" : "opacity-30"}`}>{d[0]}</span>
                  ))}
                  {h.horario && <span className="ml-1 opacity-70">{h.horario}</span>}
                  {h.aCadaSemanas && h.aCadaSemanas > 1 && (
                    <span className="ml-1 opacity-70">a cada {h.aCadaSemanas} sem. · próx. {(() => { const n = proximaData(h, today); return n ? fmtShort(n) : "—"; })()}</span>
                  )}
                </div>
                {(periodo || terminou) && (
                  <div className="mt-0.5 text-[11px] font-semibold opacity-70">
                    {terminou ? `terminou em ${fmtShort(h.ate!)}` : periodo}
                    {!terminou && h.desde && !caiNoDia(h, today) && h.desde > today ? " · começa logo" : ""}
                  </div>
                )}
              </div>
              <button className="grid size-9 place-items-center rounded-lg hover:bg-mel-100 dark:hover:bg-noite-3" onClick={() => setHabForm(h)} aria-label="Editar"><Pencil size={15} /></button>
              <button className="grid size-9 place-items-center rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950" onClick={() => setDel({ kind: "h", id: h.id })} aria-label="Excluir"><Trash2 size={15} /></button>
            </li>
            );
          })}
        </ul>
      </section>

      {habForm && <HabitoForm initial={habForm} onClose={() => setHabForm(null)} onSave={saveHab} />}
      {conForm && <ConsultaForm initial={conForm} onClose={() => setConForm(null)} onSave={saveCon} />}

      <Modal open={!!del} onClose={() => setDel(null)} title={del?.kind === "h" ? "Excluir esta rotina?" : "Excluir esta consulta?"}>
        <div className="grid grid-cols-2 gap-2">
          <button className="btn-ghost" onClick={() => setDel(null)}>Cancelar</button>
          <button
            className="btn bg-rose-600 text-white"
            onClick={() => {
              if (!del) return;
              update((d) => ({
                ...d,
                cuidados: del.kind === "h" ? { ...d.cuidados, habitos: d.cuidados.habitos.filter((x) => x.id !== del.id) } : { ...d.cuidados, consultas: d.cuidados.consultas.filter((x) => x.id !== del.id) },
              }));
              setDel(null);
            }}
          >
            Excluir
          </button>
        </div>
      </Modal>
    </div>
  );
}

function Notas() {
  const { data, update } = useStore();
  const [edit, setEdit] = useState(false);
  const [txt, setTxt] = useState(data.cuidados.notas || "");
  const notas = data.cuidados.notas || "";
  return (
    <details className="card-rosa">
      <summary className="cursor-pointer font-black">🧴 Meus produtos e lembretes</summary>
      {edit ? (
        <div className="mt-3 space-y-2">
          <textarea className="field h-64 text-sm" value={txt} onChange={(e) => setTxt(e.target.value)} />
          <div className="grid grid-cols-2 gap-2">
            <button className="btn-ghost" onClick={() => { setTxt(notas); setEdit(false); }}>Cancelar</button>
            <button className="btn-rosa" onClick={() => { update((d) => ({ ...d, cuidados: { ...d.cuidados, notas: txt } })); setEdit(false); }}>Salvar</button>
          </div>
        </div>
      ) : (
        <div className="mt-3">
          {notas ? <div className="whitespace-pre-wrap text-sm leading-relaxed">{notas}</div> : <p className="text-sm opacity-70">Anote aqui seus produtos e lembretes.</p>}
          <button className="btn-ghost mt-3 !min-h-10" onClick={() => { setTxt(notas); setEdit(true); }}><Pencil size={15} /> Editar</button>
        </div>
      )}
    </details>
  );
}

function ConsultaRow({ c, meta, badge, onEdit, onDel, onDone }: { c: Consulta; meta: string; badge: React.ReactNode; onEdit: () => void; onDel: () => void; onDone: () => void }) {
  return (
    <li className="flex items-center gap-3 rounded-xl border border-pink-100 bg-white p-2.5 dark:border-pink-950 dark:bg-pink-950/30">
      <input type="checkbox" className="size-6 shrink-0 accent-pink-400" checked={c.done} onChange={onDone} aria-label="Consulta feita" />
      <div className="min-w-0 flex-1">
        <div className={`font-black ${c.done ? "line-through opacity-60" : ""}`}>{c.especialidade || "Consulta"}</div>
        <div className="text-xs font-semibold opacity-70">{meta}{c.local ? ` · ${c.local}` : ""}</div>
        {c.obs && <div className="text-xs">{c.obs}</div>}
      </div>
      <div className="shrink-0">{badge}</div>
      <div className="flex shrink-0 flex-col">
        <button className="grid size-8 place-items-center rounded-lg hover:bg-mel-100 dark:hover:bg-noite-3" onClick={onEdit} aria-label="Editar"><Pencil size={14} /></button>
        <button className="grid size-8 place-items-center rounded-lg text-rose-600" onClick={onDel} aria-label="Excluir"><Trash2 size={14} /></button>
      </div>
    </li>
  );
}

function HabitoForm({ initial, onClose, onSave }: { initial: Habito; onClose: () => void; onSave: (h: Habito) => void }) {
  const [h, setH] = useState(initial);
  const set = <K extends keyof Habito>(k: K, v: Habito[K]) => setH((x) => ({ ...x, [k]: v }));
  const toggleDia = (i: number) => set("dias", h.dias.includes(i) ? h.dias.filter((x) => x !== i) : [...h.dias, i].sort());
  return (
    <Modal open onClose={onClose} title={initial.nome ? "Editar rotina" : "Nova rotina"}>
      <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); onSave({ ...h, nome: h.nome.trim() || TIPO_INFO[h.tipo].label }); }}>
        <div>
          <span className="label">Tipo</span>
          <div className="grid grid-cols-4 gap-2">
            {(Object.keys(TIPO_INFO) as HabitoTipo[]).map((t) => (
              <button type="button" key={t} onClick={() => set("tipo", t)} className={`min-h-14 rounded-xl text-xs font-bold ${h.tipo === t ? "bg-pink-300 text-pink-950" : "bg-white dark:bg-noite-3"}`}>
                <div className="text-lg">{TIPO_INFO[t].emoji}</div>{TIPO_INFO[t].label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="label" htmlFor="hn">Nome</label>
          <input id="hn" className="field" value={h.nome} onChange={(e) => set("nome", e.target.value)} placeholder={h.tipo === "remedio" ? "Ex.: nome do remédio" : "Ex.: Skincare noite"} />
        </div>
        <div>
          <span className="label">Dias</span>
          <div className="flex flex-wrap gap-1.5">
            {DIAS_GRADE_CURTO.map((d, i) => (
              <button type="button" key={d} onClick={() => toggleDia(i)} className={`min-h-10 min-w-11 rounded-lg text-sm font-bold ${h.dias.includes(i) ? "bg-pink-300 text-pink-950" : "bg-white dark:bg-noite-3"}`}>{d}</button>
            ))}
          </div>
          <div className="mt-1.5 flex gap-3 text-xs font-bold">
            <button type="button" className="underline" onClick={() => set("dias", [0, 1, 2, 3, 4, 5, 6])}>Todos</button>
            <button type="button" className="underline" onClick={() => set("dias", [0, 1, 2, 3, 4])}>Seg a Sex</button>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="hr">Repetir</label>
            <select id="hr" className="field" value={h.aCadaSemanas || 1} onChange={(e) => { const n = Number(e.target.value); setH((x) => ({ ...x, aCadaSemanas: n > 1 ? n : undefined, desde: n > 1 ? x.desde || todayISO() : x.desde })); }}>
              <option value={1}>Toda semana</option>
              <option value={2}>A cada 2 semanas</option>
              <option value={3}>A cada 3 semanas</option>
              <option value={4}>A cada 4 semanas</option>
            </select>
          </div>
          <div />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="hd">Começa em{h.aCadaSemanas && h.aCadaSemanas > 1 ? "" : " (opcional)"}</label>
            <input id="hd" type="date" className="field" value={h.desde || ""} onChange={(e) => set("desde", e.target.value || undefined)} />
          </div>
          <div>
            <label className="label" htmlFor="ha">Termina em (opcional)</label>
            <input id="ha" type="date" className="field" value={h.ate || ""} onChange={(e) => set("ate", e.target.value || undefined)} />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="hh">Horário (opcional)</label>
          <input id="hh" type="time" className="field" value={h.horario} onChange={(e) => set("horario", e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="hp">Passos (um por linha)</label>
          <textarea id="hp" className="field h-28" value={h.passos} onChange={(e) => set("passos", e.target.value)} placeholder={"Limpeza\nHidratante\nProtetor solar"} />
        </div>
        <label className="flex items-center gap-2 text-sm font-bold">
          <input type="checkbox" className="size-5 accent-mel-500" checked={h.ativo} onChange={(e) => set("ativo", e.target.checked)} /> Rotina ativa
        </label>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className="btn-ghost" onClick={onClose}>Cancelar</button>
          <button type="submit" className="btn-rosa">Salvar</button>
        </div>
      </form>
    </Modal>
  );
}

function ConsultaForm({ initial, onClose, onSave }: { initial: Consulta; onClose: () => void; onSave: (c: Consulta) => void }) {
  const [c, setC] = useState(initial);
  const set = <K extends keyof Consulta>(k: K, v: Consulta[K]) => setC((x) => ({ ...x, [k]: v }));
  return (
    <Modal open onClose={onClose} title={initial.especialidade ? "Editar consulta" : "Nova consulta"}>
      <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); onSave({ ...c, especialidade: c.especialidade.trim(), local: c.local.trim(), obs: c.obs.trim() }); }}>
        <div>
          <label className="label" htmlFor="ce">Especialidade / exame</label>
          <input id="ce" list="esp" className="field" value={c.especialidade} onChange={(e) => set("especialidade", e.target.value)} required placeholder="Ex.: Ginecologista" />
          <datalist id="esp">{ESPECIALIDADES.map((x) => <option key={x} value={x} />)}</datalist>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="cd">Data</label>
            <input id="cd" type="date" className="field" value={c.date} onChange={(e) => set("date", e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="chh">Hora</label>
            <input id="chh" type="time" className="field" value={c.hora} onChange={(e) => set("hora", e.target.value)} />
          </div>
        </div>
        <p className="-mt-2 text-xs opacity-70">Sem data = vai para “Preciso marcar”.</p>
        <div>
          <label className="label" htmlFor="cl">Local / médico(a)</label>
          <input id="cl" className="field" value={c.local} onChange={(e) => set("local", e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="co">Observações</label>
          <textarea id="co" className="field h-20" value={c.obs} onChange={(e) => set("obs", e.target.value)} placeholder="Ex.: levar exames, jejum" />
        </div>
        <label className="flex items-center gap-2 text-sm font-bold">
          <input type="checkbox" className="size-5 accent-emerald-500" checked={c.done} onChange={(e) => set("done", e.target.checked)} /> Consulta já feita
        </label>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className="btn-ghost" onClick={onClose}>Cancelar</button>
          <button type="submit" className="btn-rosa">Salvar</button>
        </div>
      </form>
    </Modal>
  );
}
