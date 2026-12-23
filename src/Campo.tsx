import { useId } from 'react';
import type { LucideIcon } from 'lucide-react';

type Props = {
  etiqueta: string;
  valor: string;
  alCambiar: (valor: string) => void;
  error?: string;
  valido?: boolean;
  tipo?: string;
  ejemplo?: string;
  opciones?: string[];
  Icono?: LucideIcon;
};

export default function Campo({ etiqueta, valor, alCambiar, error, valido, tipo = 'text', ejemplo, opciones, Icono }: Props) {
  const id = useId();
  const comun = {
    id,
    value: valor,
    className: `campo ${Icono ? 'con-icono' : ''} ${error ? 'error' : valido ? 'valido' : ''}`,
    'aria-invalid': Boolean(error),
    'aria-describedby': error ? `${id}-error` : undefined,
  };

  return (
    <div>
      <label htmlFor={id} className="text-[10px] font-bold text-slate-600 uppercase block mb-1">{etiqueta}</label>
      <div className="relative">
        {Icono && <Icono className="absolute left-2.5 top-2 w-4 h-4 text-slate-400" />}
        {opciones ? (
          <select {...comun} onChange={(e) => alCambiar(e.target.value)}>
            {opciones.map((o) => <option key={o}>{o}</option>)}
          </select>
        ) : (
          <input {...comun} type={tipo} placeholder={ejemplo} onChange={(e) => alCambiar(e.target.value)} />
        )}
      </div>
      {error && <span id={`${id}-error`} className="text-[11px] font-medium text-red-600 mt-1 block">{error}</span>}
    </div>
  );
}
