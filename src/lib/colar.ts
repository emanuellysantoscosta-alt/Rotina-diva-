"use client";

import { normalize, useStore } from "./store";

/** Lê a área de transferência (precisa ser chamado num toque) e importa link ou JSON. */
export function useColarDados() {
  const { importData } = useStore();
  return async (): Promise<string> => {
    let txt = "";
    try {
      txt = (await navigator.clipboard.readText()).trim();
    } catch {
      return "Não consegui ler o que você copiou. Toque em “Colar” quando o iPhone perguntar.";
    }
    if (!txt) return "Nada copiado ainda. Copie seus dados primeiro.";
    const m = txt.match(/#(importar|adicionar)=([A-Za-z0-9_-]+)/);
    if (m) {
      window.location.hash = `${m[1]}=${m[2]}`;
      return "ok";
    }
    try {
      const parsed = JSON.parse(txt);
      if (!parsed || typeof parsed !== "object" || !("grade" in parsed)) throw new Error();
      importData(normalize(parsed));
      return "ok";
    } catch {
      return "O que está copiado não parece ser dados do planner.";
    }
  };
}
