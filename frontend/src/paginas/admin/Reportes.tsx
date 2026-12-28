import { useState } from 'react';
import { Download } from 'lucide-react';
import { Espera } from '../../componentes/Aviso';
import Barras, { Lineas, Reparto } from '../../componentes/Barras';
import Campo from '../../componentes/Campo';
import { nombreEstado } from '../../componentes/Estado';
import type { Columna } from '../../componentes/Listado';
import { Tabla } from '../../componentes/Tabla';
import Titulo from '../../componentes/Titulo';
import type { Precision, Reporte, Tramo } from '../../tipos';
import { bajarExcel } from '../../util/excel';
import { pdfReporte } from '../../util/pdf';
import { dia, numero, PASOS } from '../../util/textos';
import { useDatos } from '../../util/useDatos';

const TIPOS: Record<Reporte['tipo'], string> = {
  TODO: 'Ingresos y salidas', INGRESOS: 'Solo ingresos', SALIDAS: 'Solo salidas', MENORES: 'Menores de edad', SAG: 'Declaraciones SAG',
};
const PERIODOS = [[1, 'Hoy'], [7, 'Últimos 7 días'], [30, 'Últimos 30 días'], [0, 'Elegir fechas']] as const;
const VISTAS = ['Barras', 'Líneas', 'Tabla'] as const;

const PASO: Columna<Reporte['pasos'][number]>[] = [
  { titulo: 'Paso', texto: (p) => p.nombre },
  { titulo: 'Ingresos', texto: (p) => numero(p.ingresos) },
  { titulo: 'Salidas', texto: (p) => numero(p.salidas) },
  { titulo: 'Total', texto: (p) => numero(p.total) },
  { titulo: 'Aprobados', texto: (p) => `${numero(p.aprobados, 1)} %` },
  { titulo: 'Cruce promedio', texto: (p) => (p.minutos ? `${p.minutos} min` : 'No aplica') },
];

const PRECISION: Columna<Precision>[] = [
  { titulo: 'Paso', texto: (p) => p.paso },
  { titulo: 'Cruces comparados', texto: (p) => numero(p.cruces) },
  { titulo: 'Error de la estimación', texto: (p) => `${numero(p.error, 1)} min` },
  { titulo: 'Error usando solo el promedio', texto: (p) => `${numero(p.errorPromedio, 1)} min` },
];

const TRAMO: { titulo: string; texto: (t: Tramo) => number }[] = [
  { titulo: 'Ingresos', texto: (t) => t.ingresos },
  { titulo: 'Salidas', texto: (t) => t.salidas },
  { titulo: 'Total', texto: (t) => t.ingresos + t.salidas },
  { titulo: 'Personas', texto: (t) => t.personas },
];

const hace = (dias: number) => {
  const d = new Date();
  d.setDate(d.getDate() - dias);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

function medidas(r: Reporte): [string, string][] {
  const flujo: [string, string][] = [['Ingresos', numero(r.ingresos)], ['Salidas', numero(r.salidas)]];
  if (r.tipo === 'SAG') return [['Declaraciones', numero(r.total)], ['Aprobadas', numero(r.estados.APROBADO)], ['Rechazadas', numero(r.estados.RECHAZADO)], ['Por revisar', numero(r.estados.INSPECCION)]];
  if (r.tipo === 'MENORES') return [['Menores', numero(r.total)], ...flujo, ['En regla', `${numero(r.aprobados, 1)} %`]];
  return [['Vehículos', numero(r.total)], ['Personas', numero(r.personas)], ...(r.tipo === 'TODO' ? flujo : []), ['Aprobados', `${numero(r.aprobados, 1)} %`], ['Cruce promedio', `${r.minutos} min`]];
}

function EsperaEstimada() {
  const { datos } = useDatos<Precision[]>('/admin/esperas');
  if (!datos?.length) return null;
  return (
    <section className="max-w-4xl">
      <h2 className="mb-1 text-xl font-bold">Qué tan bien se estima la espera</h2>
      <p className="mb-3 text-gris">A los pasajeros se les muestra la espera según el paso, la hora y si es fin de semana. Aquí se estima la última semana con los datos anteriores y se compara con lo que demoró cada cruce.</p>
      <Tabla columnas={PRECISION} filas={datos} id={(p) => p.paso} vacio="" />
    </section>
  );
}

export default function Reportes() {
  const [tipo, setTipo] = useState<Reporte['tipo']>('TODO');
  const [paso, setPaso] = useState('');
  const [dias, setDias] = useState(7);
  const [fechas, setFechas] = useState({ desde: hace(13), hasta: hace(0) });
  const [vista, setVista] = useState<(typeof VISTAS)[number]>('Barras');

  const rango = dias ? { desde: hace(dias - 1), hasta: hace(0) } : fechas;
  const consulta = new URLSearchParams({ tipo, ...rango, ...(paso && { paso }) });
  const { datos, error, recargar } = useDatos<Reporte>(`/admin/reportes?${consulta}`);
  const r = error ? null : datos;

  const titulo = `Reporte de ${TIPOS[tipo].toLowerCase()}`.replace('sag', 'SAG');
  const unidad = tipo === 'MENORES' ? 'Menores' : tipo === 'SAG' ? 'Declaraciones' : 'Vehículos';
  const tramos: Columna<Tramo>[] = [{ titulo: r?.porHora ? 'Hora' : 'Día', texto: (t) => t.etiqueta }, ...TRAMO.map((c) => ({ ...c, texto: (t: Tramo) => numero(c.texto(t)) }))];

  return (
    <div className="flex flex-col gap-9 px-6 py-8 lg:px-9">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <Titulo>Reportes</Titulo>
          {r && <p className="mt-3 text-lg text-gris">Del {dia(r.desde)} al {dia(r.hasta)}, {paso || 'todos los pasos'}</p>}
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button type="button" className="boton-borde" disabled={!r} onClick={() => r && pdfReporte(r, titulo, paso, medidas(r))}><Download aria-hidden className="size-5" /> PDF</button>
          <button
            type="button" className="boton-borde" disabled={!r}
            onClick={() => r && bajarExcel(titulo, r.serie, [{ titulo: r.porHora ? 'Hora' : 'Día', texto: (t) => t.etiqueta }, ...TRAMO])}
          >
            <Download aria-hidden className="size-5" /> Excel
          </button>
        </div>
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex max-w-full flex-col gap-1.5 font-semibold">Tipo de reporte
          <select className="entrada font-normal" value={tipo} onChange={(e) => setTipo(e.target.value as Reporte['tipo'])}>
            {Object.entries(TIPOS).map(([valor, nombre]) => <option key={valor} value={valor}>{nombre}</option>)}
          </select>
        </label>
        <label className="flex max-w-full flex-col gap-1.5 font-semibold">Paso
          <select className="entrada font-normal" value={paso} onChange={(e) => setPaso(e.target.value)}>
            <option value="">Todos</option>{PASOS.map((p) => <option key={p}>{p}</option>)}
          </select>
        </label>
        {!dias && (
          <>
            <Campo etiqueta="Desde" type="date" max={hace(0)} valor={fechas.desde} alCambiar={(v) => v && setFechas({ ...fechas, desde: v })} />
            <Campo etiqueta="Hasta" type="date" max={hace(0)} valor={fechas.hasta} alCambiar={(v) => v && setFechas({ ...fechas, hasta: v })} />
          </>
        )}
      </div>
      <div role="group" aria-label="Período" className="flex flex-wrap gap-x-7 border-b border-tinta">
        {PERIODOS.map(([n, nombre]) => (
          <button key={n} type="button" aria-pressed={dias === n} onClick={() => setDias(n)} className="border-b-3 border-transparent py-3 text-lg text-gris aria-pressed:border-rojo aria-pressed:font-bold aria-pressed:text-tinta">{nombre}</button>
        ))}
      </div>
      {!r ? <Espera error={error} reintentar={recargar} /> : (
        <>
          <dl className="flex flex-wrap gap-6">
            {medidas(r).map(([a, b]) => (
              <div key={a} className="min-w-[min(9rem,100%)] flex-1 border-t-2 border-tinta pt-2"><dt className="text-gris">{a}</dt><dd className="text-4xl font-extrabold tracking-tight">{b}</dd></div>
            ))}
          </dl>
          <section>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-bold">{unidad} por {r.porHora ? 'hora' : 'día'}</h2>
              <div role="group" aria-label="Ver como" className="flex gap-5">
                {VISTAS.map((v) => <button key={v} type="button" aria-pressed={vista === v} onClick={() => setVista(v)} className="border-b-3 border-transparent py-1.5 text-gris aria-pressed:border-rojo aria-pressed:font-bold aria-pressed:text-tinta">{v}</button>)}
              </div>
            </div>
            {vista === 'Barras' && <Barras puntos={r.serie.map((t) => ({ etiqueta: t.etiqueta, total: t.ingresos + t.salidas }))} nombre={unidad} />}
            {vista === 'Líneas' && <Lineas tramos={r.serie} />}
            {vista === 'Tabla' && <Tabla columnas={tramos} filas={r.serie} id={(t) => t.etiqueta} vacio="Sin datos en este período." />}
            <p className="mt-3 text-gris">
              {r.mayor ? `Mayor flujo: ${r.mayor}. ` : 'Sin movimientos en este período. '}
              {r.variacion !== null && `${numero(Math.abs(r.variacion), 1)} % ${r.variacion < 0 ? 'menos' : 'más'} que en el período anterior.`}
            </p>
          </section>
          <div className="flex flex-wrap gap-x-12 gap-y-9">
            <section className="min-w-0 flex-[3_1_min(30rem,100%)]">
              <h2 className="mb-2 text-xl font-bold">Por paso fronterizo</h2>
              <Tabla columnas={PASO} filas={r.pasos} id={(p) => p.nombre} vacio="Sin datos en este período." />
            </section>
            <section className="min-w-0 flex-[2_1_min(20rem,100%)]">
              <h2 className="mb-3 text-xl font-bold">Por resultado</h2>
              <Reparto valores={r.estados} nombres={nombreEstado} />
            </section>
          </div>
          <EsperaEstimada />
        </>
      )}
    </div>
  );
}
