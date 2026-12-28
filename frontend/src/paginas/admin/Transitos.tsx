import { useEffect, useRef, useState } from 'react';
import { Download, Plus } from 'lucide-react';
import Aviso, { Espera } from '../../componentes/Aviso';
import Campo from '../../componentes/Campo';
import Estado, { nombreEstado } from '../../componentes/Estado';
import type { Columna } from '../../componentes/Listado';
import { Paginas, Tabla } from '../../componentes/Tabla';
import Titulo from '../../componentes/Titulo';
import type { DetalleTransito, EstadoTransito, Pagina, Transito } from '../../tipos';
import { pedir } from '../../util/api';
import { bajarExcel } from '../../util/excel';
import { hora, momento, numero, PASOS } from '../../util/textos';
import { useDatos } from '../../util/useDatos';
import NuevoTransito from './NuevoTransito';

const ESTADOS: EstadoTransito[] = ['EN_TRANSITO', 'INSPECCION', 'APROBADO', 'RECHAZADO'];

const COLUMNAS: Columna<Transito>[] = [
  { titulo: 'Patente', texto: (t) => t.patente },
  { titulo: 'Conductor', texto: (t) => t.conductor },
  { titulo: 'Paso', texto: (t) => t.paso },
  { titulo: 'Hora', texto: (t) => momento(t.fecha) },
  { titulo: 'Estado', texto: (t) => nombreEstado(t.estado), ver: (t) => <Estado valor={t.estado} /> },
];

const sentido = (t: Transito) => (t.sentido === 'INGRESO' ? 'Ingreso al país' : 'Salida del país');

const EXCEL: Columna<Transito>[] = [
  { titulo: 'Manifiesto', texto: (t) => t.manifiesto },
  ...COLUMNAS,
  { titulo: 'Transportista', texto: (t) => t.transportista },
  { titulo: 'Carga', texto: (t) => t.carga },
  { titulo: 'Toneladas', texto: (t) => (t.toneladas ? numero(t.toneladas, 1) : '') },
  { titulo: 'Vehículo', texto: (t) => t.tipo },
  { titulo: 'Personas', texto: (t) => numero(t.personas) },
  { titulo: 'Sentido', texto: sentido },
];

function Detalle({ id, alCambiar }: { id: number; alCambiar: () => void }) {
  const { datos, setDatos, error, recargar } = useDatos<DetalleTransito>(`/admin/transitos/${id}`);
  const [fallo, setFallo] = useState('');
  if (!datos) return <Espera error={error} reintentar={recargar} />;
  const { transito: t, eventos } = datos;

  const inspeccionar = () => pedir<DetalleTransito>(`/admin/transitos/${id}/inspeccion`, 'POST').then(
    (d) => { setDatos(d); setFallo(''); alCambiar(); },
    (e: Error) => setFallo(e.message),
  );

  return (
    <>
      <p className="text-gris">{t.manifiesto}</p>
      <h2 className="text-4xl leading-tight font-extrabold tracking-tight">{t.patente}</h2>
      <p className="text-lg"><Estado valor={t.estado} />{t.minutos && <span className="text-gris"> en {t.minutos} minutos</span>}</p>
      <dl className="mt-5 grid grid-cols-[repeat(auto-fit,minmax(8.5rem,1fr))] gap-x-5 gap-y-3.5">
        {[
          ['Conductor', t.conductor], ['Transportista', t.transportista], ['Carga', t.toneladas ? `${t.carga}, ${numero(t.toneladas, 1)} t` : t.carga],
          ['Paso', t.paso], ['Cruce', sentido(t)], ['Vehículo', `${t.tipo}, ${t.personas} ${t.personas === 1 ? 'persona' : 'personas'}`],
        ].map(([a, b]) => (
          <div key={a}><dt className="text-sm text-gris">{a}</dt><dd className="font-semibold">{b}</dd></div>
        ))}
      </dl>
      <h3 className="mt-7 text-lg font-bold">Historial</h3>
      <ol>
        {eventos.map((e) => (
          <li key={e.id} className="flex gap-4 border-b border-linea py-3">
            <span className="w-12 shrink-0 font-semibold">{hora(e.hora)}</span>
            <span><strong className={e.grave ? 'text-mal' : ''}>{e.titulo}</strong><span className="block text-gris">{e.detalle}</span></span>
          </li>
        ))}
      </ol>
      {fallo && <div className="mt-4"><Aviso>{fallo}</Aviso></div>}
      {t.estado === 'EN_TRANSITO' && <button type="button" className="boton mt-6" onClick={inspeccionar}>Enviar a inspección</button>}
      {t.estado === 'INSPECCION' && <p className="mt-6 font-semibold">El funcionario de la PDI y Aduanas decide si cruza.</p>}
    </>
  );
}

export default function Transitos() {
  const [texto, setTexto] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [paso, setPaso] = useState('');
  const [estado, setEstado] = useState('');
  const [pagina, setPagina] = useState(0);
  const [elegido, setElegido] = useState<number | null>(null);
  const [creando, setCreando] = useState(false);
  const panel = useRef<HTMLElement>(null);

  const filtros = new URLSearchParams(Object.entries({ paso, estado, texto: busqueda, pagina: String(pagina) }).filter(([, v]) => v));
  const { datos, error, recargar } = useDatos<Pagina<Transito>>(`/admin/transitos?${filtros}`, 20);

  useEffect(() => {
    const espera = setTimeout(() => { setBusqueda(texto); setPagina(0); }, 300);
    return () => clearTimeout(espera);
  }, [texto]);

  const elegir = (t: Transito) => {
    setElegido(t.id);
    // En pantallas angostas el detalle queda debajo de la lista
    if (panel.current?.offsetLeft === 0) panel.current.scrollIntoView?.();
  };

  const actual = elegido ?? datos?.filas[0]?.id ?? null;

  return (
    <div className="flex flex-1 flex-col xl:flex-row">
      <div className="flex min-w-0 flex-1 flex-col gap-6 px-6 py-8 lg:px-9">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <Titulo>Tránsitos</Titulo>
          <button type="button" className="boton" onClick={() => setCreando(true)}><Plus aria-hidden className="size-5" /> Registrar</button>
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-[min(13rem,100%)] flex-1"><Campo etiqueta="Patente, conductor o empresa" type="search" valor={texto} alCambiar={setTexto} /></div>
          <label className="flex max-w-full flex-col gap-1.5 font-semibold">Paso
            <select className="entrada font-normal" value={paso} onChange={(e) => { setPaso(e.target.value); setPagina(0); }}>
              <option value="">Todos</option>{PASOS.map((p) => <option key={p}>{p}</option>)}
            </select>
          </label>
          <label className="flex max-w-full flex-col gap-1.5 font-semibold">Estado
            <select className="entrada font-normal" value={estado} onChange={(e) => { setEstado(e.target.value); setPagina(0); }}>
              <option value="">Todos</option>{ESTADOS.map((e) => <option key={e} value={e}>{nombreEstado(e)}</option>)}
            </select>
          </label>
        </div>
        {!datos ? <Espera error={error} reintentar={recargar} /> : (
          <>
            <Tabla columnas={COLUMNAS} filas={datos.filas} id={(t) => t.id} elegida={actual ?? undefined} alElegir={elegir} vacio="No hay tránsitos con esa búsqueda." />
            <Paginas pagina={datos.pagina} paginas={datos.paginas} ir={(n) => { setPagina(n); setElegido(null); }} texto={`${numero(datos.total)} tránsitos`} />
            <button type="button" className="boton-borde self-start" disabled={!datos.filas.length} onClick={() => bajarExcel('Tránsitos', datos.filas, EXCEL)}>
              <Download aria-hidden className="size-5" /> Bajar esta página en Excel
            </button>
          </>
        )}
      </div>
      <aside ref={panel} aria-label="Detalle del tránsito" className="bg-fondo px-6 py-8 lg:px-8 xl:w-96 2xl:w-[27rem]">
        {actual ? <Detalle key={actual} id={actual} alCambiar={recargar} /> : <p className="text-gris">Elija un tránsito para ver su historial.</p>}
      </aside>
      {creando && <NuevoTransito cerrar={() => setCreando(false)} alCrear={(id) => { setCreando(false); setPagina(0); setElegido(id); recargar(); }} />}
    </div>
  );
}
