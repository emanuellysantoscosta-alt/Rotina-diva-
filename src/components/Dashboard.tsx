"use client";

import { ArrowRight, CalendarClock } from "lucide-react";
import { useStore, useToday } from "@/lib/store";
import { npjTotals, prazos, treinoSemana, eventoStatus, STATUS_LABEL } from "@/lib/calc";
import { DIAS_GRADE, DIAS_GRADE_CURTO, addDays, fmtShort, gradeIndex, parseISO, fmtLong } from "@/lib/dates";
import { Badge, Personagem, Progress, Stat } from "./ui";
import TodayBlocks from "./TodayBlocks";
import { emFerias, gradeVisivel } from "@/lib/ferias";
import FeriasControl from "./Ferias";
import type { TabId } from "./AppShell";
import { useEffect, useState } from "react";
import { TIPO_INFO, feito, habitosDoDia, porPeriodo, proximaConsulta, toggleCheck } from "@/lib/cuidados";
import { diffDays as dd, weekdayName } from "@/lib/dates";
import { Check } from "lucide-react";

function saudacao(h: number) {
  if (h < 5) return "Boa madrugada";
  if (h < 12) return "Bom dia";
  if (h < 18) return "Boa tarde";
  return "Boa noite";
}

const toneOf = { concluido: "green", urgente: "red", atencao: "yellow", tranquilo: "green" } as const;

export default function Dashboard({ go }: { go: (t: TabId) => void }) {
  const { data, update } = useStore();
  const today = useToday();
  const [hour, setHour] = useState(12);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHour(new Date().getHours());
  }, []);

  const ferias = emFerias(data, today);
  const npj = npjTotals(data);
  const pz = prazos(data, today);
  const tr = treinoSemana(data, today);
  const dayIdx = gradeIndex(today);
  const hab = habitosDoDia(data, today);
  const habFeitos = hab.filter((h) => feito(data, today, h.id)).length;
  const prox = proximaConsulta(data, today);
  const aMarcar = data.cuidados.consultas.filter((c) => !c.done && !c.date).length;

  return (
    <div className="space-y-5">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#efb5bc] via-[#f6d3d7] to-[#fbe9e8] p-5 text-cafe ring-1 ring-mel-200 dark:from-[#4a2a30] dark:via-[#3a2328] dark:to-noite-2 dark:text-mel-50 dark:ring-noite-3 shadow-sm md:p-7">
        <Personagem id="painel" className="absolute -bottom-24 right-2 h-56 w-auto md:right-8 md:h-64" />
        <div className="relative pr-24 md:pr-40">
        <p className="text-sm font-bold opacity-80 first-letter:uppercase">{fmtLong(parseISO(today))}</p>
        <h1 className="mt-1 text-3xl font-black md:text-4xl">
          {saudacao(hour)}{data.nome ? `, ${data.nome}` : ""}! 🌸
        </h1>
        <p className="mt-1 font-semibold opacity-80">Hoje é {DIAS_GRADE[dayIdx].toLowerCase()}. Bora com calma e constância.</p>
        </div>
      </section>

      <FeriasControl compact />

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Cuidados */}
        <section className="card-rosa">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-black text-pink-900 dark:text-pink-200">🎀 Cuidados de hoje</h2>
            <button className="text-sm font-bold text-pink-600 dark:text-pink-300" onClick={() => go("cuidados")}>Ver tudo</button>
          </div>
          <div className="mb-1 flex justify-between text-sm font-bold">
            <span>{habFeitos} de {hab.length} feitos</span>
            {hab.length > 0 && habFeitos === hab.length && <span>✨ tudo certo!</span>}
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full bg-pink-100 dark:bg-pink-950"><div className="h-full rounded-full bg-pink-400 transition-[width] duration-500" style={{ width: `${hab.length ? (habFeitos / hab.length) * 100 : 0}%` }} /></div>
          {porPeriodo(hab).map((g) => (
            <div key={g.id} className="mt-3">
              <h3 className="mb-1.5 text-xs font-black uppercase tracking-wider text-pink-700 dark:text-pink-300">{g.titulo}</h3>
              <ul className="grid gap-2">
            {g.habitos.map((h) => {
              const ok = feito(data, today, h.id);
              return (
                <li key={h.id}>
                  <button onClick={() => update((d) => toggleCheck(d, today, h.id))} className={`flex w-full items-center gap-3 rounded-xl p-2 text-left transition active:scale-[.98] ${ok ? "bg-pink-50 dark:bg-pink-950/40" : h.tipo === "remedio" ? "bg-pink-100 dark:bg-pink-900/40" : "bg-white dark:bg-pink-950/30"}`} aria-pressed={ok}>
                    <span className={`grid size-9 shrink-0 place-items-center rounded-lg border-2 ${ok ? "border-pink-400 bg-pink-400 text-white" : "border-pink-200 bg-white dark:border-noite-3 dark:bg-noite-2"}`}>{ok ? <Check size={18} strokeWidth={3} /> : TIPO_INFO[h.tipo].emoji}</span>
                    <span className={`flex-1 font-bold ${ok ? "line-through opacity-60" : ""}`}>{h.nome}</span>
                    {h.horario && <span className="text-xs font-bold opacity-60 tabular-nums">{h.horario}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
            </div>
          ))}
          <button onClick={() => go("cuidados")} className="mt-3 flex w-full items-center gap-3 rounded-xl border border-dashed border-pink-300 p-2.5 text-left dark:border-pink-900">
            <span className="text-xl">🩺</span>
            <span className="min-w-0 flex-1 text-sm">
              {prox ? (
                <><b>{prox.especialidade}</b> · {fmtShort(prox.date)} ({weekdayName(prox.date).toLowerCase()}){prox.hora ? ` às ${prox.hora}` : ""} · {dd(today, prox.date) === 0 ? "hoje!" : `em ${dd(today, prox.date)} dias`}</>
              ) : (
                <>Nenhuma consulta marcada.</>
              )}
              {aMarcar > 0 && <span className="block text-xs font-bold text-rose-600 dark:text-rose-300">{aMarcar} para marcar</span>}
            </span>
          </button>
        </section>

        {/* NPJ */}
        {!ferias && <button onClick={() => go("npj")} className="card text-left transition hover:-translate-y-0.5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-black">⚖️ Estágio NPJ</h2>
            <ArrowRight size={18} className="opacity-50" />
          </div>
          <div className="mb-1 flex items-baseline justify-between text-sm font-bold">
            <span>Horas</span>
            <span className="tabular-nums">{fmtNum(npj.horas)}h / {data.npj.metaHoras}h · {(npj.pct * 100).toFixed(1).replace(".", ",")}%</span>
          </div>
          <Progress value={npj.pct} tone="violet" />
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Stat label="Cumpridas" value={`${fmtNum(npj.horas)}h`} />
            <Stat label="Faltam" value={`${fmtNum(npj.horasFaltam)}h`} />
          </div>
          <div className="mt-3 mb-1 flex items-baseline justify-between text-sm font-bold">
            <span>Audiências</span>
            <span className="tabular-nums">{npj.aud} / {data.npj.metaAudiencias} · faltam {npj.audFaltam}</span>
          </div>
          <div className="flex flex-wrap gap-1.5" aria-label={`${npj.aud} de ${data.npj.metaAudiencias} audiências`}>
            {Array.from({ length: data.npj.metaAudiencias }).map((_, i) => (
              <span key={i} className={`grid size-6 place-items-center rounded-full text-xs ${i < npj.aud ? "bg-violet-500 text-white" : "bg-mel-100 dark:bg-noite-3"}`}>
                {i < npj.aud ? "✓" : ""}
              </span>
            ))}
          </div>
        </button>}

        {/* Prazos */}
        {!ferias && <button onClick={() => go("provas")} className="card text-left transition hover:-translate-y-0.5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-black">📚 Faculdade — Prazos</h2>
            <ArrowRight size={18} className="opacity-50" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Stat label="Próximos 7 dias" value={pz.em7} />
            <Stat label="Próximos 30 dias" value={pz.em30} />
          </div>
          <div className="mt-3 space-y-2">
            {pz.proximos.length === 0 && <p className="text-sm text-cafe-2/70 dark:text-mel-200/70">Nenhum prazo pela frente. 🎉</p>}
            {pz.proximos.map(({ e, dias }) => {
              const st = eventoStatus(e, today);
              return (
                <div key={e.id} className="flex items-center gap-3 rounded-xl bg-mel-50 p-2 dark:bg-noite-3/60">
                  <div className="w-12 shrink-0 text-center">
                    <div className="text-lg font-black leading-none tabular-nums">{dias}</div>
                    <div className="text-[10px] font-bold opacity-70">{dias === 1 ? "dia" : "dias"}</div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-bold">{e.materia}</div>
                    <div className="truncate text-xs opacity-70">{fmtShort(e.date)} · {e.tipo}{e.desc && e.desc !== "-" ? ` · ${e.desc}` : ""}</div>
                  </div>
                  <Badge tone={toneOf[st.status]}>{STATUS_LABEL[st.status].split(" ")[0]}</Badge>
                </div>
              );
            })}
          </div>
        </button>}

        {/* Treino */}
        <button onClick={() => go("treino")} className="card text-left transition hover:-translate-y-0.5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-black">🐾 Treino</h2>
            {tr.bateu ? <Badge tone="green">✅ Meta batida!</Badge> : <Badge tone="red">❌ Ainda não</Badge>}
          </div>
          <div className="mb-1 flex items-baseline justify-between text-sm font-bold">
            <span>Semana {tr.semana} (seg-sex)</span>
            <span className="tabular-nums">{tr.feitos} / {data.treinoMeta} dias</span>
          </div>
          <Progress value={data.treinoMeta ? tr.feitos / data.treinoMeta : 0} tone="green" />
          <div className="mt-3 grid grid-cols-5 gap-1.5">
            {[0, 1, 2, 3, 4].map((i) => {
              const iso = addDays(tr.monday, i);
              const ok = tr.dias.includes(iso);
              const isToday = iso === today;
              return (
                <div key={i} className={`rounded-xl p-2 text-center ${ok ? "bg-emerald-500 text-white" : "bg-mel-50 dark:bg-noite-3/60"} ${isToday ? "ring-2 ring-mel-500" : ""}`}>
                  <div className="text-xs font-bold">{DIAS_GRADE_CURTO[i]}</div>
                  <div className="text-base">{ok ? "✓" : "·"}</div>
                </div>
              );
            })}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Stat label="Treinados" value={tr.feitos} />
            <Stat label="Faltam" value={tr.faltam} />
          </div>
        </button>
      </div>

      <section className="card">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-black"><CalendarClock size={20} /> Seu dia — {DIAS_GRADE[dayIdx]}</h2>
          <button className="text-sm font-bold text-mel-700 dark:text-mel-400" onClick={() => go("grade")}>Ver semana</button>
        </div>
        <TodayBlocks grade={gradeVisivel(data, today)} dayIdx={dayIdx} />
      </section>
    </div>
  );
}

export function fmtNum(n: number) {
  return Number.isInteger(n) ? String(n) : n.toFixed(1).replace(".", ",");
}
