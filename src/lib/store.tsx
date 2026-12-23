"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import type { AppData } from "./types";
import { defaultCuidados, defaultData } from "./defaults";

const KEY = "planner-pooh:data:v1";
// Primeiro backup importado: é para ele que o "Resetar" volta.
const BASE_KEY = "planner-pooh:baseline:v1";

export function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

/** Garante que um JSON carregado (localStorage ou backup) tenha todos os campos. */
export function normalize(raw: unknown): AppData {
  const def = defaultData();
  if (!raw || typeof raw !== "object") return def;
  const r = raw as Partial<AppData> & { version?: number };
  const oldVersion = typeof r.version === "number" ? r.version : 1;
  let grade = Array.isArray(r.grade) ? r.grade : def.grade;
  if (oldVersion < 2) {
    // v2: sem jiu-jitsu na rotina
    grade = grade.map((s) => ({
      ...s,
      cells: s.cells.map((c) => (/jiu-?jitsu/i.test(c.text) ? { ...c, text: c.text.replace(/jiu-?jitsu\s*(\/|\+)?\s*/i, "").trim() || "Academia" } : c)),
    }));
  }
  const cu = (r.cuidados || {}) as Partial<AppData["cuidados"]>;
  const dc = defaultCuidados();
  return {
    version: 2,
    nome: typeof r.nome === "string" ? r.nome : def.nome,
    grade,
    npj: { ...def.npj, ...(r.npj || {}) },
    npjEntries: Array.isArray(r.npjEntries) ? r.npjEntries : def.npjEntries,
    eventos: Array.isArray(r.eventos) ? r.eventos : def.eventos,
    treinoMeta: typeof r.treinoMeta === "number" ? r.treinoMeta : def.treinoMeta,
    treinos: Array.isArray(r.treinos) ? r.treinos : def.treinos,
    cuidados: {
      habitos: Array.isArray(cu.habitos) ? cu.habitos : dc.habitos,
      checks: cu.checks && typeof cu.checks === "object" ? cu.checks : {},
      consultas: Array.isArray(cu.consultas) ? cu.consultas : [],
      notas: typeof cu.notas === "string" ? cu.notas : "",
    },
    ferias: r.ferias && typeof r.ferias === "object" ? { ativo: !!r.ferias.ativo, ate: typeof r.ferias.ate === "string" ? r.ferias.ate : "" } : def.ferias,
    npjHistorico: Array.isArray(r.npjHistorico) ? r.npjHistorico : [],
  };
}

/** Junta um pacote de "adicionar" (link #adicionar=) aos dados atuais, sem apagar nada. */
export function mergeAdd(cur: AppData, addRaw: unknown): AppData {
  const add = addRaw as Partial<AppData> & { substituirHabitos?: boolean; removerHabitos?: string[] };
  const next = { ...cur, cuidados: { ...cur.cuidados } };
  if (typeof add.nome === "string" && !cur.nome) next.nome = add.nome;
  const ac = add.cuidados;
  if (ac) {
    if (typeof ac.notas === "string") next.cuidados.notas = ac.notas;
    if (Array.isArray(ac.habitos)) {
      const base = add.substituirHabitos ? [] : cur.cuidados.habitos;
      const byId = new Map(base.map((h) => [h.id, h]));
      const hDef = { dias: [0, 1, 2, 3, 4, 5, 6], horario: "", passos: "", ativo: true, tipo: "outro" as const };
      for (const h of ac.habitos) byId.set(h.id, Object.assign({}, hDef, h));
      next.cuidados.habitos = [...byId.values()];
    }
    if (Array.isArray(add.removerHabitos)) {
      const fora = new Set(add.removerHabitos);
      next.cuidados.habitos = next.cuidados.habitos.filter((h) => !fora.has(h.id));
    }
    if (Array.isArray(ac.consultas)) {
      const byId = new Map(cur.cuidados.consultas.map((c) => [c.id, c]));
      const cDef = { date: "", hora: "", local: "", obs: "", done: false };
      for (const c of ac.consultas) byId.set(c.id, Object.assign({}, cDef, c));
      next.cuidados.consultas = [...byId.values()];
    }
  }
  for (const k of ["eventos", "npjEntries", "treinos"] as const) {
    const arr = add[k];
    if (Array.isArray(arr)) {
      const ids = new Set((cur[k] as { id: string }[]).map((x) => x.id));
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (next as any)[k] = [...cur[k], ...(arr as { id: string }[]).filter((x) => !ids.has(x.id))];
    }
  }
  if (Array.isArray(add.grade)) next.grade = add.grade;
  return next;
}

interface Ctx {
  data: AppData;
  ready: boolean;
  storageOk: boolean;
  update: (fn: (d: AppData) => AppData) => void;
  baseline: AppData | null;
  /** Importa um backup. O primeiro import vira os "dados iniciais" do Resetar. */
  importData: (d: AppData) => void;
  reset: () => void;
  forgetBaseline: () => void;
  imported: boolean;
  clearImported: () => void;
}

const StoreCtx = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(defaultData);
  const [ready, setReady] = useState(false);
  const [storageOk, setStorageOk] = useState(true);
  const [baseline, setBaseline] = useState<AppData | null>(null);
  const [imported, setImported] = useState(false);

  useEffect(() => {
    try {
      const s = localStorage.getItem(KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (s) setData(normalize(JSON.parse(s)));
      const b = localStorage.getItem(BASE_KEY);
      if (b) setBaseline(normalize(JSON.parse(b)));
    } catch {
      setStorageOk(false);
    }
    setReady(true);
  }, []);


  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setStorageOk(false);
    }
  }, [data, ready]);

  const update = useCallback((fn: (d: AppData) => AppData) => setData((d) => fn(d)), []);
  const importData = useCallback(
    (d: AppData) => {
      const n = normalize(d);
      setData(n);
      if (!baseline) {
        setBaseline(n);
        try {
          localStorage.setItem(BASE_KEY, JSON.stringify(n));
        } catch {}
      }
    },
    [baseline],
  );
  const reset = useCallback(() => setData(baseline ? normalize(JSON.parse(JSON.stringify(baseline))) : defaultData()), [baseline]);
  const forgetBaseline = useCallback(() => {
    setBaseline(null);
    try {
      localStorage.removeItem(BASE_KEY);
    } catch {}
  }, []);

  // Link de importação: ...#importar=<json em base64url>. O "#" nunca vai para o servidor.
  useEffect(() => {
    if (!ready) return;
    const decode = async (raw: string): Promise<unknown> => {
      // "z" no começo = JSON comprimido (deflate-raw) para caber em links curtos
      const comprimido = raw.startsWith("z");
      const b64 = (comprimido ? raw.slice(1) : raw).replace(/-/g, "+").replace(/_/g, "/");
      const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
      if (!comprimido) return JSON.parse(new TextDecoder().decode(bytes));
      const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
      return JSON.parse(await new Response(stream).text());
    };
    const tryImport = async () => {
      const h = window.location.hash;
      const mode = h.startsWith("#importar=") ? "importar" : h.startsWith("#adicionar=") ? "adicionar" : null;
      if (!mode) return;
      history.replaceState(null, "", window.location.pathname + "#painel");
      try {
        const parsed = (await decode(h.slice(mode.length + 2))) as Record<string, unknown>;
        if (mode === "importar" && parsed && typeof parsed === "object" && "grade" in parsed) {
          importData(parsed as unknown as AppData);
          setImported(true);
        } else if (mode === "adicionar" && parsed && typeof parsed === "object") {
          setData((d) => mergeAdd(d, parsed));
          setBaseline((b) => {
            if (!b) return b;
            const nb = mergeAdd(normalize(b), parsed);
            try {
              localStorage.setItem(BASE_KEY, JSON.stringify(nb));
            } catch {}
            return nb;
          });
          setImported(true);
        }
      } catch {
        // link inválido: ignora
      }
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    };
    tryImport();
    window.addEventListener("hashchange", tryImport);
    return () => window.removeEventListener("hashchange", tryImport);
  }, [ready, importData]);

  return (
    <StoreCtx.Provider value={{ data, ready, storageOk, update, baseline, importData, reset, forgetBaseline, imported, clearImported: () => setImported(false) }}>{children}</StoreCtx.Provider>
  );
}

export function useStore(): Ctx {
  const c = useContext(StoreCtx);
  if (!c) throw new Error("useStore fora do StoreProvider");
  return c;
}

/** Hook do "hoje" que vira à meia-noite sem precisar recarregar. */
export function useToday(): string {
  const calc = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };
  const [t, setT] = useState(calc);
  useEffect(() => {
    const id = setInterval(() => setT(calc()), 60_000);
    return () => clearInterval(id);
  }, []);
  return t;
}
