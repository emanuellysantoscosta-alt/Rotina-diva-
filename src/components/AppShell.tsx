"use client";

import { CalendarDays, Dumbbell, GraduationCap, Heart, LayoutDashboard, Moon, Scale, Settings, Sun } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { useStore } from "@/lib/store";
import Dashboard from "./Dashboard";
import Grade from "./Grade";
import Npj from "./Npj";
import Provas from "./Provas";
import Treino from "./Treino";
import Cuidados from "./Cuidados";
import SettingsModal from "./SettingsModal";
import { useColarDados } from "@/lib/colar";

export type TabId = "painel" | "grade" | "npj" | "provas" | "treino" | "cuidados";

const TABS: { id: TabId; label: string; short: string; icon: ReactNode }[] = [
  { id: "painel", label: "Painel Geral", short: "Painel", icon: <LayoutDashboard size={22} /> },
  { id: "grade", label: "Grade Semanal", short: "Grade", icon: <CalendarDays size={22} /> },
  { id: "npj", label: "Estágio NPJ", short: "NPJ", icon: <Scale size={22} /> },
  { id: "provas", label: "Provas e Entregas", short: "Provas", icon: <GraduationCap size={22} /> },
  { id: "treino", label: "Treino", short: "Treino", icon: <Dumbbell size={22} /> },
  { id: "cuidados", label: "Cuidados", short: "Cuidados", icon: <Heart size={22} /> },
];

function readHash(): TabId {
  if (typeof window === "undefined") return "painel";
  const h = window.location.hash.replace("#", "");
  return (TABS.find((t) => t.id === h)?.id ?? "painel") as TabId;
}

function useTheme() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDark(document.documentElement.classList.contains("dark"));
  }, []);
  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("planner-pooh:theme", next ? "dark" : "light");
    } catch {}
  };
  return { dark, toggle };
}

export default function AppShell() {
  const { ready, storageOk, data, imported, clearImported } = useStore();
  const colar = useColarDados();
  const [colarMsg, setColarMsg] = useState<string | null>(null);
  const vazio = data.eventos.length === 0 && data.npjEntries.length === 0 && data.treinos.length === 0 && data.cuidados.consultas.length === 0 && !data.nome;
  const [tab, setTab] = useState<TabId>("painel");
  const [settings, setSettings] = useState(false);
  const { dark, toggle } = useTheme();

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTab(readHash());
    const h = () => setTab(readHash());
    window.addEventListener("hashchange", h);
    return () => window.removeEventListener("hashchange", h);
  }, []);

  const go = (id: TabId) => {
    setTab(id);
    if (window.location.hash !== `#${id}`) history.replaceState(null, "", `#${id}`);
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="flex min-h-dvh">
      {/* Lateral (desktop) */}
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-mel-200 bg-white/70 p-4 md:flex dark:border-noite-3 dark:bg-noite-2/60">
        <div className="mb-6 flex items-center gap-2 px-2">
          <span className="text-3xl" aria-hidden>🍯</span>
          <div>
            <div className="text-lg font-black leading-none">Planner Pooh</div>
            <div className="text-xs text-cafe-2/70 dark:text-mel-200/70">faculdade · estágio · treino · cuidados</div>
          </div>
        </div>
        <nav className="flex flex-col gap-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => go(t.id)}
              className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-left font-bold transition ${tab === t.id ? (t.id === "cuidados" ? "bg-pink-300 text-pink-950 shadow-sm" : "bg-mel-500 text-cafe shadow-sm") : "text-cafe-2 hover:bg-mel-100 dark:text-mel-100 dark:hover:bg-noite-3"}`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </nav>
        <div className="mt-auto flex gap-2">
          <button className="btn-ghost flex-1" onClick={toggle}>
            {dark ? <Sun size={18} /> : <Moon size={18} />} {dark ? "Claro" : "Escuro"}
          </button>
          <button className="btn-ghost" onClick={() => setSettings(true)} aria-label="Configurações e backup">
            <Settings size={18} />
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topo (celular) */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-mel-200 bg-mel-50/90 px-4 py-2 backdrop-blur md:hidden dark:border-noite-3 dark:bg-noite/90" style={{ paddingTop: "calc(env(safe-area-inset-top) + .5rem)" }}>
          <div className="flex items-center gap-2 font-black">
            <span className="text-2xl" aria-hidden>🍯</span> Planner Pooh
          </div>
          <div className="flex gap-1">
            <button className="grid size-11 place-items-center rounded-xl hover:bg-mel-100 dark:hover:bg-noite-3" onClick={toggle} aria-label="Alternar tema">
              {dark ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button className="grid size-11 place-items-center rounded-xl hover:bg-mel-100 dark:hover:bg-noite-3" onClick={() => setSettings(true)} aria-label="Configurações e backup">
              <Settings size={20} />
            </button>
          </div>
        </header>

        <main className="pb-safe mx-auto w-full max-w-6xl flex-1 px-4 pt-4 md:px-8 md:pt-8 md:pb-10">
          {!storageOk && (
            <div className="mb-4 rounded-xl bg-rose-100 p-3 text-sm font-bold text-rose-800 dark:bg-rose-900/50 dark:text-rose-100">
              Este navegador não está deixando salvar dados. Use Exportar backup (⚙️) antes de fechar.
            </div>
          )}
          {imported && (
            <div className="card mb-4 flex items-center justify-between gap-3 border-emerald-300 bg-emerald-50 dark:bg-emerald-950/40" role="status">
              <div className="font-bold">✅ Seus dados foram importados! Pode usar à vontade.</div>
              <button className="btn-ghost !min-h-9" onClick={clearImported}>Ok</button>
            </div>
          )}
          {ready && vazio && (
            <div className="card mb-4 flex flex-wrap items-center justify-between gap-3 border-mel-300 bg-mel-100 dark:bg-noite-3">
              <div>
                <div className="font-black">🍯 Primeira vez neste aparelho?</div>
                <div className="text-sm">Copie seus dados e toque em “Colar meus dados” para trazer sua grade, provas, NPJ e cuidados.</div>
                {colarMsg && <div className="mt-1 text-sm font-bold text-rose-700 dark:text-rose-300">{colarMsg}</div>}
              </div>
              <div className="flex flex-wrap gap-2">
                <button className="btn-mel" onClick={async () => { const r = await colar(); setColarMsg(r === "ok" ? null : r); }}>📋 Colar meus dados</button>
                <button className="btn-ghost" onClick={() => setSettings(true)}>Outras opções</button>
              </div>
            </div>
          )}
          {!ready ? (
            <div className="grid h-64 place-items-center text-cafe-2/60">Carregando seu mel… 🍯</div>
          ) : (
            <>
              {tab === "painel" && <Dashboard go={go} />}
              {tab === "grade" && <Grade />}
              {tab === "npj" && <Npj />}
              {tab === "provas" && <Provas />}
              {tab === "treino" && <Treino />}
              {tab === "cuidados" && <Cuidados />}
            </>
          )}
        </main>

        {/* Barra inferior (celular) */}
        <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-6 border-t border-mel-200 bg-white/95 backdrop-blur md:hidden dark:border-noite-3 dark:bg-noite-2/95" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => go(t.id)}
              className={`flex min-h-16 flex-col items-center justify-center gap-0.5 text-[10.5px] font-bold transition ${tab === t.id ? (t.id === "cuidados" ? "text-pink-500 dark:text-pink-300" : "text-mel-600 dark:text-mel-400") : "text-cafe-2/60 dark:text-mel-200/60"}`}
              aria-current={tab === t.id ? "page" : undefined}
            >
              <span className={`grid h-8 w-11 place-items-center rounded-full transition ${tab === t.id ? (t.id === "cuidados" ? "bg-pink-100 dark:bg-pink-900/50" : "bg-mel-200 dark:bg-mel-700/40") : ""}`}>{t.icon}</span>
              {t.short}
            </button>
          ))}
        </nav>
      </div>

      <SettingsModal open={settings} onClose={() => setSettings(false)} />
    </div>
  );
}
