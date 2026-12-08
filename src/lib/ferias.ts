import type { AppData, Slot } from "./types";

/** Férias valem até o dia anterior à volta (no dia da volta já aparece a faculdade). */
export function emFerias(data: AppData, today: string): boolean {
  const f = data.ferias;
  if (!f?.ativo) return false;
  return !f.ate || today < f.ate;
}

/** Grade para mostrar: em férias, faculdade e NPJ viram "Férias". */
export function gradeVisivel(data: AppData, today: string): Slot[] {
  if (!emFerias(data, today)) return data.grade;
  return data.grade.map((s) => ({
    ...s,
    cells: s.cells.map((c) => (c.cat === "faculdade" || c.cat === "npj" ? { text: "Férias 🏖️", cat: "livre" as const } : c)),
  }));
}
