"use client";

import { Copy, Download, RotateCcw, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { normalize, useStore } from "@/lib/store";
import { todayISO } from "@/lib/dates";
import { Modal } from "./ui";
import { useColarDados } from "@/lib/colar";
import FeriasControl from "./Ferias";

export default function SettingsModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { data, update, importData, reset, baseline, forgetBaseline } = useStore();
  const [msg, setMsg] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [paste, setPaste] = useState("");
  const colar = useColarDados();
  const fileRef = useRef<HTMLInputElement>(null);

  const json = () => JSON.stringify(data, null, 2);

  const exportar = () => {
    try {
      const blob = new Blob([json()], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `planner-pooh-backup-${todayISO()}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setMsg("Backup baixado ✅");
    } catch {
      setMsg("Não deu para baixar aqui. Use “Copiar JSON”.");
    }
  };

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(json());
      setMsg("JSON copiado ✅ Cole num bloco de notas para guardar.");
    } catch {
      setMsg("Não consegui copiar. Tente “Exportar”.");
    }
  };

  const importText = (txt: string) => {
    // Também aceita um link de 1 toque colado (…#importar=… ou …#adicionar=…)
    const m = txt.trim().match(/#(importar|adicionar)=([A-Za-z0-9_-]+)/);
    if (m) {
      window.location.hash = `${m[1]}=${m[2]}`;
      setPaste("");
      onClose();
      return;
    }
    try {
      const parsed = JSON.parse(txt);
      if (!parsed || typeof parsed !== "object" || !("grade" in parsed)) throw new Error();
      importData(normalize(parsed));
      setMsg("Backup importado ✅");
      setPaste("");
    } catch {
      setMsg("Arquivo inválido. Use um backup exportado por este app.");
    }
  };

  const onFile = async (f?: File) => {
    if (!f) return;
    importText(await f.text());
    if (fileRef.current) fileRef.current.value = "";
  };

  return (
    <Modal open={open} onClose={onClose} title="⚙️ Configurações e backup">
      <div className="space-y-5">
        <div>
          <label className="label" htmlFor="nome">Seu nome (para a saudação)</label>
          <input id="nome" className="field" value={data.nome} onChange={(e) => update((d) => ({ ...d, nome: e.target.value }))} />
        </div>

        <FeriasControl />

        <div className="card space-y-3">
          <div className="font-black">Backup</div>
          <p className="text-sm text-cafe-2/80 dark:text-mel-200/80">
            Seus dados ficam só neste aparelho. Exporte de vez em quando para não perder nada (e para levar para outro aparelho).
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button className="btn-mel" onClick={exportar}><Download size={18} /> Exportar</button>
            <button className="btn-ghost" onClick={copiar}><Copy size={18} /> Copiar JSON</button>
            <button className="btn-mel col-span-2" onClick={async () => { const r = await colar(); if (r === "ok") onClose(); else setMsg(r); }}>📋 Colar meus dados</button>
            <button className="btn-ghost col-span-2" onClick={() => fileRef.current?.click()}><Upload size={18} /> Importar arquivo .json</button>
          </div>
          <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
          <details className="text-sm">
            <summary className="cursor-pointer font-bold">Ou colar o JSON / link do backup</summary>
            <textarea className="field mt-2 h-28 font-mono text-xs" value={paste} onChange={(e) => setPaste(e.target.value)} placeholder='{"version":1, ...}' />
            <button className="btn-ghost mt-2 w-full" disabled={!paste.trim()} onClick={() => importText(paste)}>Importar texto colado</button>
          </details>
        </div>

        <div className="card space-y-3 border-rose-200 dark:border-rose-900">
          <div className="font-black">Resetar</div>
          <p className="text-sm text-cafe-2/80 dark:text-mel-200/80">
            {baseline
              ? "Volta tudo para os dados iniciais (o primeiro backup que você importou neste aparelho). Apaga os lançamentos feitos depois."
              : "Ainda não há dados iniciais neste aparelho, então o Resetar deixa o app vazio. Importe seu backup de dados iniciais primeiro."}
          </p>
          {!confirmReset ? (
            <button className="btn-ghost w-full text-rose-700 dark:text-rose-300" onClick={() => setConfirmReset(true)}><RotateCcw size={18} /> Resetar para os dados iniciais</button>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <button className="btn-ghost" onClick={() => setConfirmReset(false)}>Cancelar</button>
              <button className="btn bg-rose-600 text-white hover:bg-rose-500" onClick={() => { reset(); setConfirmReset(false); setMsg("Dados resetados."); }}>Sim, resetar</button>
            </div>
          )}
          {baseline && (
            <button className="w-full text-xs font-bold text-cafe-2/70 underline dark:text-mel-200/70" onClick={() => { forgetBaseline(); setMsg("Pronto. O próximo backup importado vira os dados iniciais."); }}>
              Usar o próximo backup importado como dados iniciais
            </button>
          )}
        </div>

        {msg && <p className="rounded-xl bg-mel-200 p-3 text-center text-sm font-bold dark:bg-mel-700/40" role="status">{msg}</p>}
      </div>
    </Modal>
  );
}
