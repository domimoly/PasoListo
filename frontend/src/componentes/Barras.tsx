import type { Punto, Tramo } from '../tipos';
import { numero } from '../util/textos';

export default function Barras({ puntos, nombre }: { puntos: Punto[]; nombre: string }) {
  const maximo = Math.max(...puntos.map((p) => p.total), 1);
  const cada = Math.ceil(puntos.length / 12);
  return (
    <figure>
      <figcaption className="sr-only">{nombre}: {puntos.map((p) => `${p.etiqueta}, ${p.total}`).join('; ')}</figcaption>
      <div aria-hidden className={`flex h-52 items-end overflow-hidden ${puntos.length > 14 ? 'gap-1' : 'gap-2.5'}`}>
        {puntos.map((p, i) => (
          <div key={p.etiqueta + i} title={`${p.etiqueta}: ${p.total}`} className="flex h-full max-w-36 min-w-0 flex-1 flex-col justify-end">
            {puntos.length <= 14 && <span className="pb-1 text-sm font-semibold">{numero(p.total)}</span>}
            <div className={p.total === maximo ? 'bg-rojo' : 'bg-acento'} style={{ height: `${(p.total / maximo) * 78}%`, minHeight: 2 }} />
            <span className={`h-7 pt-1.5 text-sm whitespace-nowrap text-gris ${puntos.length > 8 && i % (cada * 2) ? 'max-sm:invisible' : ''}`}>{i % cada === 0 ? p.etiqueta : ''}</span>
          </div>
        ))}
      </div>
    </figure>
  );
}

export function Lineas({ tramos }: { tramos: Tramo[] }) {
  const maximo = Math.max(...tramos.flatMap((t) => [t.ingresos, t.salidas]), 1);
  const paso = tramos.length > 1 ? 100 / (tramos.length - 1) : 0;
  const cada = Math.ceil(tramos.length / 6);
  const puntos = (de: 'ingresos' | 'salidas') => tramos.map((t, i) => `${i * paso},${100 - (t[de] / maximo) * 94}`).join(' ');
  return (
    <figure>
      <figcaption className="mb-3 flex gap-6">
        <span className="flex items-center gap-2"><span aria-hidden className="h-1 w-6 bg-acento" />Ingresos</span>
        <span className="flex items-center gap-2"><span aria-hidden className="h-1 w-6 bg-rojo" />Salidas</span>
        <span className="sr-only">{tramos.map((t) => `${t.etiqueta}: ${t.ingresos} ingresos, ${t.salidas} salidas`).join('; ')}</span>
      </figcaption>
      <div aria-hidden className="flex gap-3">
        <div className="flex h-44 flex-col justify-between text-sm text-gris"><span>{numero(maximo)}</span><span>0</span></div>
        <div className="min-w-0 flex-1">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-44 w-full overflow-visible border-b border-tinta">
            <polyline points={puntos('ingresos')} fill="none" className="stroke-acento" strokeWidth="3" vectorEffect="non-scaling-stroke" />
            <polyline points={puntos('salidas')} fill="none" className="stroke-rojo" strokeWidth="3" vectorEffect="non-scaling-stroke" />
          </svg>
          <div className="flex justify-between pt-1.5 text-sm whitespace-nowrap text-gris">
            {tramos.filter((_, i) => i % cada === 0 || i === tramos.length - 1).map((t) => <span key={t.etiqueta}>{t.etiqueta}</span>)}
          </div>
        </div>
      </div>
    </figure>
  );
}

const COLOR = { APROBADO: 'bg-bien', EN_TRANSITO: 'bg-curso', INSPECCION: 'bg-atencion', RECHAZADO: 'bg-falla' } as const;

export function Reparto({ valores, nombres }: { valores: Record<keyof typeof COLOR, number>; nombres: (e: string) => string }) {
  const total = Object.values(valores).reduce((a, b) => a + b, 0) || 1;
  const orden = Object.keys(COLOR) as (keyof typeof COLOR)[];
  return (
    <div>
      <div aria-hidden className="flex h-9 gap-0.5">
        {orden.map((e) => valores[e] > 0 && <div key={e} className={COLOR[e]} style={{ width: `${(valores[e] / total) * 100}%`, minWidth: 6 }} />)}
      </div>
      <ul className="mt-3">
        {orden.map((e) => (
          <li key={e} className="flex items-center gap-2.5 border-b border-linea py-2">
            <span aria-hidden className={`size-3.5 border border-tinta ${COLOR[e]}`} />
            <span className="flex-1">{nombres(e)}</span>
            <strong>{numero(valores[e])}</strong>
            <span className="w-16 text-right text-gris">{numero((valores[e] / total) * 100, 1)} %</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
