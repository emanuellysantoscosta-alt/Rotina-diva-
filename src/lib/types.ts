export type Category = "faculdade" | "npj" | "trabalho" | "treino" | "livre" | "outro";

export interface Cell {
  text: string;
  cat: Category;
}

export interface Slot {
  id: string;
  start: string; // "06:00"
  end: string; // "07:00" ou "" (em diante)
  cells: Cell[]; // 7 posições: 0 = Segunda ... 6 = Domingo
}

export type NpjTipo = "Audiência" | "Plantão NPJ" | "Relatório";
export type NpjStatus = "Concluído" | "Pendente";

export interface NpjEntry {
  id: string;
  date: string; // YYYY-MM-DD
  tipo: NpjTipo;
  desc: string;
  horas: number;
  status: NpjStatus;
}

export interface NpjSettings {
  metaHoras: number;
  metaAudiencias: number;
  saldoHoras: number;
  saldoAudiencias: number;
}

export type EventoTipo = "Prova" | "Trabalho" | "Seminário" | "Relatório Estágio" | "Outro";

export interface Evento {
  id: string;
  date: string;
  materia: string;
  tipo: EventoTipo;
  desc: string;
  done: boolean;
}

export type Atividade = "Jiu-jitsu" | "Academia" | "Jiu-jitsu + Academia" | "Caminhada leve";

export interface TreinoEntry {
  id: string;
  date: string;
  atividade: Atividade;
  obs: string;
  cumpriu: boolean;
}

export interface AppData {
  version: 1;
  nome: string;
  grade: Slot[];
  npj: NpjSettings;
  npjEntries: NpjEntry[];
  eventos: Evento[];
  treinoMeta: number;
  treinos: TreinoEntry[];
}
