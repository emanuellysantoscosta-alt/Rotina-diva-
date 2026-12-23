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

// "Jiu-jitsu" e "Jiu-jitsu + Academia" ficam só para registros antigos.
export type Atividade = "Academia" | "Caminhada leve" | "Cardio" | "Alongamento" | "Jiu-jitsu" | "Jiu-jitsu + Academia";

export interface TreinoEntry {
  id: string;
  date: string;
  atividade: Atividade;
  obs: string;
  cumpriu: boolean;
}

export type HabitoTipo = "remedio" | "skincare" | "cabelo" | "outro";

export interface Habito {
  id: string;
  nome: string;
  tipo: HabitoTipo;
  dias: number[]; // índices da grade: 0 = Segunda ... 6 = Domingo
  horario: string; // "08:00" ou ""
  passos: string; // um passo por linha
  ativo: boolean;
  /** Repetir só a cada N semanas, contando a partir de `desde` (ex.: spa day quinzenal). */
  aCadaSemanas?: number;
  /** Começa nesta data (YYYY-MM-DD). Vazio = desde sempre. */
  desde?: string;
  /** Termina nesta data, inclusive (YYYY-MM-DD). Vazio = sem fim. */
  ate?: string;
  /** Não mostrar no dia em que este outro hábito (id) também cai. */
  substituidoPor?: string;
}

export interface Consulta {
  id: string;
  date: string; // "" = ainda precisa marcar
  hora: string;
  especialidade: string;
  local: string;
  obs: string;
  done: boolean;
}

export interface Cuidados {
  habitos: Habito[];
  /** data ISO -> ids dos hábitos feitos naquele dia */
  checks: Record<string, string[]>;
  consultas: Consulta[];
  /** Produtos e lembretes livres (texto). */
  notas?: string;
}

export interface Ferias {
  ativo: boolean;
  /** Dia de volta às aulas (YYYY-MM-DD). "" = até desligar. */
  ate: string;
}

export interface NpjSemestre {
  id: string;
  nome: string;
  fechadoEm: string;
  npj: NpjSettings;
  entries: NpjEntry[];
}

export interface AppData {
  version: 2;
  nome: string;
  grade: Slot[];
  npj: NpjSettings;
  npjEntries: NpjEntry[];
  eventos: Evento[];
  treinoMeta: number;
  treinos: TreinoEntry[];
  cuidados: Cuidados;
  ferias: Ferias;
  npjHistorico: NpjSemestre[];
}
