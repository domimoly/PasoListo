import { Baby, FileCheck, LogOut, UserCheck } from 'lucide-react';
import type { Vista } from '../App';
import { FUNCIONARIO } from '../datos';

const TRAMITES = [
  { vista: 'identidad', titulo: 'Validar Identidad de Personas', texto: 'Verificar cédulas y pasaportes.', Icono: UserCheck, color: 'bg-blue-50 text-[#1a3a5c]' },
  { vista: 'menor', titulo: 'Registrar Menor de Edad', texto: 'Salidas e ingresos de menores de 18 años.', Icono: Baby, color: 'bg-emerald-50 text-emerald-700' },
  { vista: 'notarial', titulo: 'Verificar Documento Notarial', texto: 'Autorizaciones notariales de viaje.', Icono: FileCheck, color: 'bg-purple-50 text-purple-700' },
] as const;

type Props = { ir: (vista: Vista) => void; salir: () => void };

export default function Panel({ ir, salir }: Props) {
  return (
    <div className="flex-1 flex flex-col space-y-4">
      <div className="bg-gradient-to-r from-[#1a3a5c] to-blue-900 text-white rounded-xl p-4 shadow">
        <h2 className="text-sm font-bold">¡Hola, {FUNCIONARIO.nombre}!</h2>
        <p className="text-[11px] text-slate-200 mt-0.5">Seleccione un procedimiento para comenzar.</p>
        <p className="mt-2.5 pt-2.5 border-t border-white/10 text-[10px] text-slate-300">RUT: {FUNCIONARIO.rut}</p>
      </div>

      <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Procedimientos operativos</h3>
      {TRAMITES.map(({ vista, titulo, texto, Icono, color }) => (
        <button key={vista} type="button" onClick={() => ir(vista)} className="bg-white p-3.5 rounded-xl border border-slate-200 hover:border-blue-400 text-left flex items-center gap-3 cursor-pointer">
          <span className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${color}`}><Icono className="w-5 h-5" /></span>
          <span>
            <strong className="block text-slate-800 text-xs">{titulo}</strong>
            <span className="text-[10px] text-slate-500">{texto}</span>
          </span>
        </button>
      ))}

      <button type="button" onClick={salir} className="w-full bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 border border-slate-300 cursor-pointer">
        <LogOut className="w-4 h-4" /> Cerrar Sesión
      </button>
    </div>
  );
}
