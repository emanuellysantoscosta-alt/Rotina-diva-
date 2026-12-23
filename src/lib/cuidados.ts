import type { AppData, Consulta, Habito, HabitoTipo } from "./types";
import { addDays, diffDays, gradeIndex } from "./dates";

export const TIPO_INFO: Record<HabitoTipo, { label: string; emoji: string }> = {
  remedio: { label: "Remédio", emoji: "💊" },
  skincare: { label: "Skincare", emoji: "🧴" },
  cabelo: { label: "Cabelo", emoji: "💇‍♀️" },
  outro: { label: "Outro", emoji: "🌼" },
};

export const ESPECIALIDADES = [
  "Ginecologista",
  "Dermatologista",
  "Psiquiatra",
  "Psicólogo(a)",
  "Clínico geral",
  "Dentista",
  "Oftalmologista",
  "Endocrinologista",
  "Nutricionista",
  "Exame de sangue",
];

/** O hábito cai nesta data? (dia da semana + repetição a cada N semanas) */
export function caiNoDia(h: Habito, iso: string): boolean {
  if (!h.dias.includes(gradeIndex(iso))) return false;
  if (h.desde && iso < h.desde) return false;
  if (h.ate && iso > h.ate) return false;
  if (h.aCadaSemanas && h.aCadaSemanas > 1 && h.desde) {
    const dias = diffDays(h.desde, iso);
    if (dias < 0) return false;
    return Math.floor(dias / 7) % h.aCadaSemanas === 0;
  }
  return true;
}

export function habitosDoDia(d: AppData, iso: string): Habito[] {
  const ativos = d.cuidados.habitos.filter((h) => h.ativo && caiNoDia(h, iso));
  const ids = new Set(ativos.map((h) => h.id));
  return ativos
    .filter((h) => !(h.substituidoPor && ids.has(h.substituidoPor)))
    .sort((a, b) => {
      // remédio primeiro, depois por horário
      if ((a.tipo === "remedio") !== (b.tipo === "remedio")) return a.tipo === "remedio" ? -1 : 1;
      const ha = a.horario || "99";
      const hb = b.horario || "99";
      return ha === hb ? 0 : ha < hb ? -1 : 1;
    });
}

export interface GrupoDoDia {
  id: "manha" | "tarde" | "noite" | "livre";
  titulo: string;
  habitos: Habito[];
}

/** Separa os hábitos do dia por período (manhã, tarde, noite, sem horário). */
export function porPeriodo(habitos: Habito[]): GrupoDoDia[] {
  const grupos: GrupoDoDia[] = [
    { id: "manha", titulo: "☀️ Manhã", habitos: [] },
    { id: "tarde", titulo: "🌤️ Tarde", habitos: [] },
    { id: "noite", titulo: "🌙 Noite", habitos: [] },
    { id: "livre", titulo: "✨ Quando der", habitos: [] },
  ];
  for (const h of habitos) {
    const hora = h.horario ? Number(h.horario.slice(0, 2)) : NaN;
    const g = Number.isNaN(hora) ? grupos[3] : hora < 12 ? grupos[0] : hora < 18 ? grupos[1] : grupos[2];
    g.habitos.push(h);
  }
  return grupos.filter((g) => g.habitos.length > 0);
}

/** Texto curto do período em que a rotina vale ("22/12 a 07/01", "a partir de 08/01"…). */
export function periodoTexto(h: Habito, fmt: (iso: string) => string): string {
  if (h.desde && h.ate) return `${fmt(h.desde)} a ${fmt(h.ate)}`;
  if (h.ate) return `até ${fmt(h.ate)}`;
  if (h.desde && !(h.aCadaSemanas && h.aCadaSemanas > 1)) return `a partir de ${fmt(h.desde)}`;
  return "";
}

export function feito(d: AppData, iso: string, id: string): boolean {
  return (d.cuidados.checks[iso] || []).includes(id);
}

export function toggleCheck(d: AppData, iso: string, id: string): AppData {
  const cur = d.cuidados.checks[iso] || [];
  const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
  return { ...d, cuidados: { ...d.cuidados, checks: { ...d.cuidados.checks, [iso]: next } } };
}

/** Dias seguidos cumpridos (contando hoje se já marcou; senão a partir de ontem). */
export function sequencia(d: AppData, h: Habito, today: string): number {
  let iso = feito(d, today, h.id) ? today : addDays(today, -1);
  let n = 0;
  for (let i = 0; i < 400; i++) {
    if (!caiNoDia(h, iso)) {
      iso = addDays(iso, -1);
      continue;
    }
    if (!feito(d, iso, h.id)) break;
    n++;
    iso = addDays(iso, -1);
  }
  return n;
}

export function consultasOrdenadas(d: AppData, today: string) {
  const all = d.cuidados.consultas;
  const aMarcar = all.filter((c) => !c.done && !c.date);
  const proximas = all
    .filter((c) => !c.done && c.date && diffDays(today, c.date) >= 0)
    .sort((a, b) => (a.date + a.hora < b.date + b.hora ? -1 : 1));
  const passadas = all
    .filter((c) => c.done || (c.date && diffDays(today, c.date) < 0))
    .sort((a, b) => (a.date < b.date ? 1 : -1));
  return { aMarcar, proximas, passadas };
}

/** Próxima data (a partir de hoje) em que o hábito cai. */
export function proximaData(h: Habito, today: string): string | null {
  for (let i = 0; i < 120; i++) {
    const iso = addDays(today, i);
    if (caiNoDia(h, iso)) return iso;
  }
  return null;
}

export function proximaConsulta(d: AppData, today: string): Consulta | null {
  return consultasOrdenadas(d, today).proximas[0] ?? null;
}
