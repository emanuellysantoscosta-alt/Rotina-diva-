import type { AppData, Category, Cell, Slot } from "./types";

export const CATEGORIES: { id: Category; label: string }[] = [
  { id: "faculdade", label: "Faculdade" },
  { id: "npj", label: "NPJ / Estágio" },
  { id: "trabalho", label: "Trabalho" },
  { id: "treino", label: "Treino" },
  { id: "livre", label: "Livre / Descanso" },
  { id: "outro", label: "Outro" },
];

/** Atividades prontas do menu suspenso, cada uma com sua categoria. */
export const PRESETS: Cell[] = [
  { text: "FACULDADE", cat: "faculdade" },
  { text: "NPJ (Estágio)", cat: "npj" },
  { text: "TRABALHO", cat: "trabalho" },
  { text: "Jiu-jitsu / Academia", cat: "treino" },
  { text: "Jiu-jitsu", cat: "treino" },
  { text: "Academia (treino completo)", cat: "treino" },
  { text: "Almoço + Academia rápida", cat: "treino" },
  { text: "Descanso / Caminhada leve", cat: "treino" },
  { text: "Banho / Deslocamento", cat: "outro" },
  { text: "Deslocamento / Chegada em casa", cat: "outro" },
  { text: "Jantar / Relaxar / Dormir", cat: "livre" },
  { text: "Estudar", cat: "faculdade" },
  { text: "Livre", cat: "livre" },
  { text: "Descanso", cat: "livre" },
  { text: "-", cat: "livre" },
];

export function guessCategory(text: string): Category {
  const p = PRESETS.find((x) => x.text.toLowerCase() === text.trim().toLowerCase());
  if (p) return p.cat;
  const t = text.toLowerCase();
  if (/faculdade|aula|prova|estud/.test(t)) return "faculdade";
  if (/npj|est[aá]gio|audi[eê]ncia/.test(t)) return "npj";
  if (/trabalho/.test(t)) return "trabalho";
  if (/jiu|academia|treino|caminhada|corrida/.test(t)) return "treino";
  if (/livre|descanso|dormir|relaxar/.test(t)) return "livre";
  return "outro";
}

const c = (text: string): Cell => ({ text, cat: guessCategory(text) });
const row = (id: string, start: string, end: string, cells: string[]): Slot => ({
  id,
  start,
  end,
  cells: cells.map(c),
});

/** Grade padrão genérica (seus dados entram pelo backup em ⚙️ > Importar). */
export const DEFAULT_GRADE: Slot[] = [
  row("s1", "06:00", "08:00", ["Livre", "Livre", "Livre", "Livre", "Livre", "Livre", "Livre"]),
  row("s2", "08:00", "12:00", ["Livre", "Livre", "Livre", "Livre", "Livre", "Livre", "Livre"]),
  row("s3", "12:00", "14:00", ["Livre", "Livre", "Livre", "Livre", "Livre", "Livre", "Livre"]),
  row("s4", "14:00", "18:00", ["Livre", "Livre", "Livre", "Livre", "Livre", "Livre", "Livre"]),
  row("s5", "18:00", "", ["Livre", "Livre", "Livre", "Livre", "Livre", "Livre", "Descanso"]),
];

export function defaultData(): AppData {
  return {
    version: 1,
    nome: "",
    grade: DEFAULT_GRADE.map((s) => ({ ...s, cells: s.cells.map((x) => ({ ...x })) })),
    npj: { metaHoras: 30, metaAudiencias: 10, saldoHoras: 0, saldoAudiencias: 0 },
    npjEntries: [],
    eventos: [],
    treinoMeta: 5,
    treinos: [],
  };
}
