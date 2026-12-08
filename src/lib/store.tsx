"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import type { AppData } from "./types";
import { defaultData } from "./defaults";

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
  const r = raw as Partial<AppData>;
  return {
    version: 1,
    nome: typeof r.nome === "string" ? r.nome : def.nome,
    grade: Array.isArray(r.grade) ? r.grade : def.grade,
    npj: { ...def.npj, ...(r.npj || {}) },
    npjEntries: Array.isArray(r.npjEntries) ? r.npjEntries : def.npjEntries,
    eventos: Array.isArray(r.eventos) ? r.eventos : def.eventos,
    treinoMeta: typeof r.treinoMeta === "number" ? r.treinoMeta : def.treinoMeta,
    treinos: Array.isArray(r.treinos) ? r.treinos : def.treinos,
  };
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
}

const StoreCtx = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(defaultData);
  const [ready, setReady] = useState(false);
  const [storageOk, setStorageOk] = useState(true);
  const [baseline, setBaseline] = useState<AppData | null>(null);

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

  return (
    <StoreCtx.Provider value={{ data, ready, storageOk, update, baseline, importData, reset, forgetBaseline }}>{children}</StoreCtx.Provider>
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
