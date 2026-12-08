import type { AppData, Evento, NpjEntry, TreinoEntry } from "./types";
import { diffDays, gradeIndex, isoWeek, mondayOf, parseISO } from "./dates";

export function npjTotals(d: AppData) {
  const done = d.npjEntries.filter((e) => e.status === "Concluído");
  const horas = d.npj.saldoHoras + done.reduce((s, e) => s + (Number(e.horas) || 0), 0);
  const aud = d.npj.saldoAudiencias + done.filter((e) => e.tipo === "Audiência").length;
  const pendentes = d.npjEntries.filter((e) => e.status === "Pendente").length;
  return {
    horas,
    horasFaltam: Math.max(0, d.npj.metaHoras - horas),
    pct: d.npj.metaHoras > 0 ? Math.min(1, horas / d.npj.metaHoras) : 0,
    aud,
    audFaltam: Math.max(0, d.npj.metaAudiencias - aud),
    audPct: d.npj.metaAudiencias > 0 ? Math.min(1, aud / d.npj.metaAudiencias) : 0,
    pendentes,
  };
}

/** Avisos herdados da planilha: mínimo 1h, máximo 6h e não pode cair em dia de aula. */
export function npjWarning(e: NpjEntry): string | null {
  if (e.tipo === "Audiência") return null;
  if (!e.horas) return null;
  if (e.horas < 1) return "Mín 1h";
  if (e.horas > 6) return "Máx 6h";
  const wd = parseISO(e.date).getDay();
  if (wd >= 2 && wd <= 5) return "Dia de aula";
  return null;
}

export type EventoStatus = "concluido" | "urgente" | "atencao" | "tranquilo";

export function eventoStatus(e: Evento, today: string): { status: EventoStatus; dias: number } {
  const dias = diffDays(today, e.date);
  if (e.done || dias < 0) return { status: "concluido", dias };
  if (dias <= 3) return { status: "urgente", dias };
  if (dias <= 7) return { status: "atencao", dias };
  return { status: "tranquilo", dias };
}

export const STATUS_LABEL: Record<EventoStatus, string> = {
  concluido: "✅ Concluído",
  urgente: "🔴 Urgente",
  atencao: "🟡 Atenção",
  tranquilo: "🟢 Tranquilo",
};

export function prazos(d: AppData, today: string) {
  const futuros = d.eventos
    .filter((e) => !e.done)
    .map((e) => ({ e, dias: diffDays(today, e.date) }))
    .filter((x) => x.dias >= 0)
    .sort((a, b) => a.dias - b.dias);
  return {
    em7: futuros.filter((x) => x.dias <= 7).length,
    em30: futuros.filter((x) => x.dias <= 30).length,
    proximos: futuros.slice(0, 3),
  };
}

/** Dias úteis (seg-sex) com treino cumprido na semana que começa na segunda `monday`. */
export function diasTreinadosSemana(treinos: TreinoEntry[], monday: string): string[] {
  const dias = new Set<string>();
  for (const t of treinos) {
    if (!t.cumpriu) continue;
    if (mondayOf(t.date) !== monday) continue;
    if (gradeIndex(t.date) > 4) continue;
    dias.add(t.date);
  }
  return [...dias].sort();
}

export function treinoSemana(d: AppData, today: string) {
  const monday = mondayOf(today);
  const dias = diasTreinadosSemana(d.treinos, monday);
  const feitos = dias.length;
  return {
    monday,
    dias,
    feitos,
    faltam: Math.max(0, d.treinoMeta - feitos),
    bateu: feitos >= d.treinoMeta,
    semana: isoWeek(today),
  };
}

export function treinoPorSemana(d: AppData) {
  const map = new Map<string, TreinoEntry[]>();
  for (const t of d.treinos) {
    const m = mondayOf(t.date);
    if (!map.has(m)) map.set(m, []);
    map.get(m)!.push(t);
  }
  return [...map.entries()]
    .sort((a, b) => (a[0] < b[0] ? 1 : -1))
    .map(([monday, items]) => {
      const feitos = diasTreinadosSemana(items, monday).length;
      return {
        monday,
        semana: isoWeek(monday),
        items: items.sort((a, b) => (a.date < b.date ? 1 : -1)),
        feitos,
        bateu: feitos >= d.treinoMeta,
      };
    });
}
