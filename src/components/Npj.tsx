"use client";

import { Pencil, Plus, Scale, Trash2 } from "lucide-react";
import { useState } from "react";
import { uid, useStore, useToday } from "@/lib/store";
import { npjTotals, npjWarning } from "@/lib/calc";
import { fmtDate, weekdayName } from "@/lib/dates";
import type { NpjEntry, NpjSemestre, NpjStatus, NpjTipo } from "@/lib/types";
import { Badge, Empty, Modal, Progress, SectionTitle, Stat } from "./ui";
import { fmtNum } from "./Dashboard";

const TIPOS: NpjTipo[] = ["Audiência", "Plantão NPJ", "Relatório"];
const tipoTone = { "Audiência": "violet", "Plantão NPJ": "mel", "Relatório": "blue" } as const;

export default function Npj() {
  const { data, update } = useStore();
  const t = npjTotals(data);
  const [form, setForm] = useState<NpjEntry | null>(null);
  const [fTipo, setFTipo] = useState<"" | NpjTipo>("");
  const [fStatus, setFStatus] = useState<"" | NpjStatus>("");
  const [delId, setDelId] = useState<string | null>(null);
  const today = useToday();

  const list = data.npjEntries
    .filter((e) => (!fTipo || e.tipo === fTipo) && (!fStatus || e.status === fStatus))
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

  const setNpj = (k: keyof typeof data.npj, v: number) => update((d) => ({ ...d, npj: { ...d.npj, [k]: isNaN(v) ? 0 : v } }));

  const save = (e: NpjEntry) => {
    update((d) => {
      const exists = d.npjEntries.some((x) => x.id === e.id);
      return { ...d, npjEntries: exists ? d.npjEntries.map((x) => (x.id === e.id ? e : x)) : [...d.npjEntries, e] };
    });
    setForm(null);
  };

  const novo = (): NpjEntry => ({ id: uid(), date: today, tipo: "Plantão NPJ", desc: "", horas: 4, status: "Concluído" });

  return (
    <div className="space-y-5">
      <SectionTitle personagem="faculdade" icon={<Scale size={22} />} title="Estágio NPJ" sub="Horas e audiências somam sozinhas" right={<button className="btn-mel" onClick={() => setForm(novo())}><Plus size={18} /> Lançar</button>} />

      <div className="grid gap-4 md:grid-cols-2">
        <div className="card">
          <div className="mb-1 flex items-baseline justify-between font-black">
            <span>Horas</span>
            <span className="tabular-nums">{(t.pct * 100).toFixed(1).replace(".", ",")}%</span>
          </div>
          <Progress value={t.pct} tone="violet" />
          <div className="mt-3 grid grid-cols-3 gap-2">
            <Stat label="Cumpridas" value={`${fmtNum(t.horas)}h`} />
            <Stat label="Faltam" value={`${fmtNum(t.horasFaltam)}h`} />
            <Stat label="Meta" value={`${data.npj.metaHoras}h`} />
          </div>
        </div>
        <div className="card">
          <div className="mb-1 flex items-baseline justify-between font-black">
            <span>Audiências / relatórios</span>
            <span className="tabular-nums">{t.aud}/{data.npj.metaAudiencias}</span>
          </div>
          <Progress value={t.audPct} tone="violet" />
          <div className="mt-3 grid grid-cols-3 gap-2">
            <Stat label="Assistidas" value={t.aud} />
            <Stat label="Faltam" value={t.audFaltam} />
            <Stat label="Pendentes" value={t.pendentes} sub="lançamentos" />
          </div>
        </div>
      </div>

      <details className="card">
        <summary className="cursor-pointer font-black">🎯 Metas e saldo inicial</summary>
        <p className="mt-2 text-sm text-cafe-2/80 dark:text-mel-200/80">
          O saldo inicial soma com os lançamentos. Os lançamentos da planilha (14h e 3 audiências) já estão no histórico, por isso o saldo começa em 0.
        </p>
        <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
          <NumField label="Meta de horas" value={data.npj.metaHoras} onChange={(v) => setNpj("metaHoras", v)} />
          <NumField label="Meta de audiências" value={data.npj.metaAudiencias} onChange={(v) => setNpj("metaAudiencias", v)} />
          <NumField label="Saldo inicial (h)" value={data.npj.saldoHoras} onChange={(v) => setNpj("saldoHoras", v)} step={0.5} />
          <NumField label="Saldo inicial (aud.)" value={data.npj.saldoAudiencias} onChange={(v) => setNpj("saldoAudiencias", v)} />
        </div>
      </details>

      <section className="card">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-black">Histórico ({list.length})</h2>
          <div className="flex gap-2">
            <select className="field !w-auto !py-2" value={fTipo} onChange={(e) => setFTipo(e.target.value as NpjTipo | "")} aria-label="Filtrar por tipo">
              <option value="">Todos os tipos</option>
              {TIPOS.map((x) => <option key={x}>{x}</option>)}
            </select>
            <select className="field !w-auto !py-2" value={fStatus} onChange={(e) => setFStatus(e.target.value as NpjStatus | "")} aria-label="Filtrar por status">
              <option value="">Todos status</option>
              <option>Concluído</option>
              <option>Pendente</option>
            </select>
          </div>
        </div>
        {list.length === 0 ? (
          <Empty>Nenhum lançamento com esses filtros.</Empty>
        ) : (
          <ul className="divide-y divide-mel-100 dark:divide-noite-3">
            {list.map((e) => {
              const w = npjWarning(e);
              return (
                <li key={e.id} className="flex items-center gap-3 py-3">
                  <div className="w-16 shrink-0 text-center">
                    <div className="text-sm font-black tabular-nums">{fmtDate(e.date).slice(0, 5)}</div>
                    <div className="text-[11px] font-bold opacity-60">{weekdayName(e.date).slice(0, 3)}</div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge tone={tipoTone[e.tipo]}>{e.tipo}</Badge>
                      {e.status === "Concluído" ? <Badge tone="green">✅ Concluído</Badge> : <Badge tone="yellow">⏳ Pendente</Badge>}
                      {w && <Badge tone="red">⚠ {w}</Badge>}
                    </div>
                    <div className="mt-1 truncate text-sm font-bold">{e.desc || "—"}</div>
                  </div>
                  <div className="w-12 shrink-0 text-right font-black tabular-nums">{e.horas ? `${fmtNum(e.horas)}h` : "—"}</div>
                  <div className="flex shrink-0">
                    <button className="grid size-10 place-items-center rounded-lg hover:bg-mel-100 dark:hover:bg-noite-3" onClick={() => setForm(e)} aria-label="Editar"><Pencil size={16} /></button>
                    <button className="grid size-10 place-items-center rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950" onClick={() => setDelId(e.id)} aria-label="Excluir"><Trash2 size={16} /></button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <NovoSemestre />

      {form && <NpjForm initial={form} isNew={!data.npjEntries.some((x) => x.id === form.id)} onClose={() => setForm(null)} onSave={save} />}

      <Modal open={!!delId} onClose={() => setDelId(null)} title="Excluir lançamento?">
        <div className="grid grid-cols-2 gap-2">
          <button className="btn-ghost" onClick={() => setDelId(null)}>Cancelar</button>
          <button className="btn bg-rose-600 text-white" onClick={() => { update((d) => ({ ...d, npjEntries: d.npjEntries.filter((x) => x.id !== delId) })); setDelId(null); }}>Excluir</button>
        </div>
      </Modal>
    </div>
  );
}

function NumField({ label, value, onChange, step = 1 }: { label: string; value: number; onChange: (v: number) => void; step?: number }) {
  return (
    <div>
      <label className="label">{label}</label>
      <input type="number" inputMode="decimal" min={0} step={step} className="field" value={value} onChange={(e) => onChange(parseFloat(e.target.value.replace(",", ".")))} />
    </div>
  );
}

function NpjForm({ initial, isNew, onClose, onSave }: { initial: NpjEntry; isNew: boolean; onClose: () => void; onSave: (e: NpjEntry) => void }) {
  const [e, setE] = useState<NpjEntry>(initial);
  const [horasTxt, setHorasTxt] = useState(String(initial.horas || "").replace(".", ","));
  const set = <K extends keyof NpjEntry>(k: K, v: NpjEntry[K]) => setE((x) => ({ ...x, [k]: v }));
  const preview = npjWarning({ ...e, horas: parseFloat(horasTxt.replace(",", ".")) || 0 });

  return (
    <Modal open onClose={onClose} title={isNew ? "Novo lançamento NPJ" : "Editar lançamento"}>
      <form
        className="space-y-4"
        onSubmit={(ev) => {
          ev.preventDefault();
          onSave({ ...e, desc: e.desc.trim(), horas: parseFloat(horasTxt.replace(",", ".")) || 0 });
        }}
      >
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="nd">Data</label>
            <input id="nd" type="date" className="field" value={e.date} onChange={(x) => set("date", x.target.value)} required />
          </div>
          <div>
            <label className="label">Dia da semana</label>
            <input className="field bg-mel-50 dark:bg-noite-3" value={weekdayName(e.date)} readOnly tabIndex={-1} />
          </div>
        </div>
        <div>
          <span className="label">Tipo</span>
          <div className="grid grid-cols-3 gap-2">
            {TIPOS.map((t) => (
              <button type="button" key={t} onClick={() => { set("tipo", t); if (t === "Audiência" && !horasTxt) setHorasTxt(""); }} className={`min-h-11 rounded-xl text-sm font-bold ${e.tipo === t ? "bg-violet-500 text-white" : "bg-white dark:bg-noite-3"}`}>
                {t}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="label" htmlFor="ndesc">Nº relatório / descrição</label>
          <input id="ndesc" className="field" value={e.desc} onChange={(x) => set("desc", x.target.value)} placeholder="Ex.: Audiência de conciliação" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="nh">Horas</label>
            <input id="nh" inputMode="decimal" className="field" value={horasTxt} onChange={(x) => setHorasTxt(x.target.value.replace(/[^\d.,]/g, ""))} placeholder={e.tipo === "Audiência" ? "opcional" : "ex.: 4,5"} />
          </div>
          <div>
            <span className="label">Status</span>
            <div className="grid grid-cols-2 gap-1">
              {(["Concluído", "Pendente"] as NpjStatus[]).map((s) => (
                <button type="button" key={s} onClick={() => set("status", s)} className={`min-h-11 rounded-xl text-xs font-bold ${e.status === s ? (s === "Concluído" ? "bg-emerald-500 text-white" : "bg-amber-400 text-cafe") : "bg-white dark:bg-noite-3"}`}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>
        {preview && <p className="rounded-xl bg-rose-100 p-2 text-sm font-bold text-rose-800 dark:bg-rose-900/50 dark:text-rose-100">⚠ {preview === "Dia de aula" ? "Essa data cai em dia de aula (ter a sex)." : preview === "Mín 1h" ? "Mínimo de 1h por lançamento." : "Máximo de 6h por lançamento."}</p>}
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className="btn-ghost" onClick={onClose}>Cancelar</button>
          <button type="submit" className="btn-mel">Salvar</button>
        </div>
      </form>
    </Modal>
  );
}

function semestreAtual(today: string) {
  const [y, m] = today.split("-").map(Number);
  return `${y}/${m <= 6 ? 1 : 2}`;
}

function NovoSemestre() {
  const { data, update } = useStore();
  const today = useToday();
  const [open, setOpen] = useState(false);
  const [nome, setNome] = useState("");
  const [verId, setVerId] = useState<string | null>(null);
  const t = npjTotals(data);
  const pendentes = data.npjEntries.filter((e) => e.status === "Pendente").length;

  const fechar = () => {
    update((d) => {
      const sem: NpjSemestre = {
        id: uid(),
        nome: nome.trim() || semestreAtual(today),
        fechadoEm: today,
        npj: { ...d.npj },
        entries: d.npjEntries.filter((e) => e.status === "Concluído"),
      };
      return {
        ...d,
        npjHistorico: [sem, ...d.npjHistorico],
        npjEntries: d.npjEntries.filter((e) => e.status !== "Concluído"),
        npj: { ...d.npj, saldoHoras: 0, saldoAudiencias: 0 },
      };
    });
    setOpen(false);
  };

  const ver = data.npjHistorico.find((s) => s.id === verId);

  return (
    <section className="card space-y-3">
      <h2 className="font-black">🎓 Semestres</h2>
      <p className="text-sm text-cafe-2/80 dark:text-mel-200/80">
        Terminou as horas? Comece um semestre novo: o progresso volta para zero e o que você fez fica guardado aqui embaixo.
      </p>
      <button className="btn-mel w-full" onClick={() => { setNome(semestreAtual(today)); setOpen(true); }}>Começar novo semestre</button>

      {data.npjHistorico.length > 0 && (
        <ul className="divide-y divide-mel-100 dark:divide-noite-3">
          {data.npjHistorico.map((s) => {
            const st = npjTotals({ ...data, npj: s.npj, npjEntries: s.entries });
            return (
              <li key={s.id}>
                <button className="flex w-full items-center justify-between gap-3 py-3 text-left" onClick={() => setVerId(s.id)}>
                  <span className="font-black">{s.nome}</span>
                  <span className="text-sm font-bold tabular-nums">{fmtNum(st.horas)}h · {st.aud} aud. {st.horas >= s.npj.metaHoras ? "✅" : ""}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Começar novo semestre?">
        <div className="space-y-3">
          <p className="text-sm">
            Vou guardar este semestre ({fmtNum(t.horas)}h e {t.aud} audiências) no histórico e zerar o progresso.
            {pendentes > 0 && ` Os ${pendentes} lançamentos pendentes continuam no semestre novo.`}
          </p>
          <div>
            <label className="label" htmlFor="sem-nome">Nome do semestre que terminou</label>
            <input id="sem-nome" className="field" value={nome} onChange={(e) => setNome(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button className="btn-ghost" onClick={() => setOpen(false)}>Cancelar</button>
            <button className="btn-mel" onClick={fechar}>Começar</button>
          </div>
        </div>
      </Modal>

      <Modal open={!!ver} onClose={() => setVerId(null)} title={ver ? `Semestre ${ver.nome}` : ""}>
        {ver && (
          <div className="space-y-3">
            <ul className="divide-y divide-mel-100 dark:divide-noite-3">
              {[...ver.entries].sort((a, b) => (a.date < b.date ? -1 : 1)).map((e) => (
                <li key={e.id} className="flex items-center justify-between gap-2 py-2 text-sm">
                  <span className="tabular-nums font-bold">{fmtDate(e.date).slice(0, 5)}</span>
                  <span className="min-w-0 flex-1 truncate">{e.tipo}{e.desc ? ` · ${e.desc}` : ""}</span>
                  <span className="font-black tabular-nums">{e.horas ? `${fmtNum(e.horas)}h` : "—"}</span>
                </li>
              ))}
            </ul>
            <button
              className="btn-ghost w-full text-rose-700"
              onClick={() => {
                update((d) => ({ ...d, npjEntries: [...d.npjEntries, ...ver.entries], npj: { ...ver.npj }, npjHistorico: d.npjHistorico.filter((x) => x.id !== ver.id) }));
                setVerId(null);
              }}
            >
              Desfazer: trazer este semestre de volta
            </button>
          </div>
        )}
      </Modal>
    </section>
  );
}
