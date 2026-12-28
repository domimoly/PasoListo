import { useMemo, useState, type ReactNode } from 'react';
import { Download } from 'lucide-react';
import { bajarExcel } from '../util/excel';
import { numero } from '../util/textos';
import { usePartes } from '../util/usePartes';
import { CargarMas, Espera } from './Aviso';
import Campo from './Campo';
import { Paginas, Tabla } from './Tabla';
import Titulo from './Titulo';

export type Columna<T> = { titulo: string; texto: (fila: T) => string; ver?: (fila: T) => ReactNode; ancho?: string };

type Props<T> = {
  titulo: string;
  resumen: (filas: T[]) => string;
  ruta: string;
  columnas: Columna<T>[];
  id: (fila: T) => string | number;
  buscar: string;
  filtros?: { etiqueta: string; opciones: string[]; valor: (fila: T) => string }[];
  accion?: (fila: T, cambiar: (nueva: T) => void, quitar: () => void) => ReactNode;
  crear?: (agregar: (nueva: T) => void) => ReactNode;
};

const POR_PAGINA = 12;

export default function Listado<T extends object>({ titulo, resumen, ruta, columnas, id, buscar, filtros, accion, crear }: Props<T>) {
  const { datos, setDatos, error, hayMas, recargar, cargarMas } = usePartes<T>(ruta, id);
  const [texto, setTexto] = useState('');
  const [elegidas, setElegidas] = useState<Record<string, string>>({});
  const [pagina, setPagina] = useState(0);

  const filas = useMemo(() => {
    const busca = texto.trim().toLowerCase();
    return (datos ?? []).filter((f) =>
      (filtros ?? []).every((x) => !elegidas[x.etiqueta] || x.valor(f) === elegidas[x.etiqueta]) && (!busca || columnas.some((c) => c.texto(f).toLowerCase().includes(busca))));
  }, [datos, texto, elegidas, columnas, filtros]);

  if (!datos) return <div className="px-6 py-8 lg:px-9"><Titulo>{titulo}</Titulo><Espera error={error} reintentar={recargar} /></div>;

  const cambiar = (nueva: T) => setDatos(datos.map((f) => (id(f) === id(nueva) ? nueva : f)));
  const visibles = filas.slice(pagina * POR_PAGINA, (pagina + 1) * POR_PAGINA);
  const extra: Columna<T>[] = accion ? [{ titulo: 'Acción', texto: () => '', ver: (f) => accion(f, cambiar, () => setDatos(datos.filter((x) => id(x) !== id(f)))) }] : [];

  return (
    <div className="flex flex-1 flex-col gap-6 px-6 py-8 lg:px-9">
      <div className="flex flex-col gap-3">
        <Titulo>{titulo}</Titulo>
        <p className="text-lg text-gris">{hayMas && 'De lo más reciente: '}{resumen(datos)}</p>
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-[min(14rem,100%)] flex-1"><Campo etiqueta={buscar} type="search" valor={texto} alCambiar={(v) => { setTexto(v); setPagina(0); }} /></div>
        {filtros?.map((x) => (
          <label key={x.etiqueta} className="flex w-56 max-w-full flex-col gap-1.5 font-semibold">
            {x.etiqueta}
            <select className="entrada font-normal" value={elegidas[x.etiqueta] ?? ''} onChange={(e) => { setElegidas({ ...elegidas, [x.etiqueta]: e.target.value }); setPagina(0); }}>
              <option value="">Todos</option>
              {x.opciones.map((o) => <option key={o}>{o}</option>)}
            </select>
          </label>
        ))}
        <button type="button" className="boton-borde" disabled={!filas.length} onClick={() => bajarExcel(titulo, filas, columnas)}>
          <Download aria-hidden className="size-5" /> Excel
        </button>
        {crear?.((nueva) => setDatos([nueva, ...datos]))}
      </div>
      <Tabla columnas={[...columnas, ...extra]} filas={visibles} id={id} vacio="No hay resultados con esa búsqueda." />
      <Paginas pagina={pagina} paginas={Math.ceil(filas.length / POR_PAGINA)} ir={setPagina} texto={`${numero(filas.length)} de ${numero(datos.length)}${hayMas ? ' cargadas' : ''}`} />
      {hayMas && <CargarMas error={error} alPedir={cargarMas} />}
    </div>
  );
}
