import type { ReactNode } from 'react';
import { ArrowLeft, CheckCircle2, XCircle } from 'lucide-react';

type Props = { titulo: string; bajada: string; volver: () => void; textoVolver?: string; children: ReactNode };

export function Pantalla({ titulo, bajada, volver, textoVolver = 'Volver al Menú', children }: Props) {
  return (
    <div className="flex-1 flex flex-col space-y-4">
      <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
        <button type="button" onClick={volver} aria-label="Volver" className="p-1 hover:bg-slate-200 rounded-full text-[#1a3a5c] cursor-pointer">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h2 className="text-xs font-bold text-[#1a3a5c] uppercase tracking-wider">{titulo}</h2>
          <p className="text-[9px] text-slate-500">{bajada}</p>
        </div>
      </div>
      {children}
      <button type="button" onClick={volver} className="w-full border border-[#1a3a5c] text-[#1a3a5c] font-semibold py-2 rounded text-xs hover:bg-slate-100 cursor-pointer">
        {textoVolver}
      </button>
    </div>
  );
}

export type Aviso = { ok: boolean; texto: string; folio?: string };

export function Resultado({ aviso }: { aviso: Aviso | null }) {
  if (!aviso) return null;
  const Icono = aviso.ok ? CheckCircle2 : XCircle;
  const color = aviso.ok ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800';
  return (
    <div role="status" className={`p-3.5 rounded-xl border flex items-start gap-2 ${color}`}>
      <Icono className="w-5 h-5 shrink-0" />
      <div className="text-xs font-medium leading-normal">
        <p>{aviso.texto}</p>
        {aviso.folio && (
          <span className="inline-block mt-1 bg-emerald-600 text-white font-mono text-[10px] font-bold px-1.5 rounded">
            Folio: {aviso.folio}
          </span>
        )}
      </div>
    </div>
  );
}

export const FORMULARIO = 'bg-white p-4 rounded-xl border border-slate-200 space-y-3 shadow-xs';
export const BOTON = 'w-full bg-[#1a3a5c] text-white font-semibold py-2 px-4 rounded-lg text-xs hover:bg-[#122a44] cursor-pointer flex items-center justify-center gap-1.5';
