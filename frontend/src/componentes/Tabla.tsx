import type { Columna } from './Listado';

type Props<T> = {
  columnas: Columna<T>[];
  filas: T[];
  id: (fila: T) => string | number;
  vacio: string;
  elegida?: string | number;
  alElegir?: (fila: T) => void;
};

export function Tabla<T>({ columnas, filas, id, vacio, elegida, alElegir }: Props<T>) {
  return (
    <div className="relative overflow-x-auto">
      <table className="w-full min-w-160 border-collapse text-left">
        <thead>
          <tr className="border-b-2 border-tinta">
            {columnas.map((c) => <th key={c.titulo} scope="col" className="px-3 py-2.5 text-sm font-medium text-gris">{c.titulo}</th>)}
          </tr>
        </thead>
        <tbody>
          {filas.map((f) => (
            <tr key={id(f)} className={`border-b border-linea ${elegida === id(f) ? 'bg-elegido' : ''}`}>
              {columnas.map((c, i) => {
                const contenido = c.ver ? c.ver(f) : c.texto(f);
                return i === 0 ? (
                  <th key={c.titulo} scope="row" className="px-3 py-3.5 align-top font-bold whitespace-nowrap">
                    {alElegir ? <button type="button" aria-pressed={elegida === id(f)} onClick={() => alElegir(f)} className="font-bold underline decoration-linea decoration-2 underline-offset-4 hover:decoration-rojo">{contenido}</button> : contenido}
                  </th>
                ) : <td key={c.titulo} className="px-3 py-3.5 align-top">{contenido}</td>;
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {!filas.length && <p className="py-8 text-gris">{vacio}</p>}
    </div>
  );
}

export function Paginas({ pagina, paginas, ir, texto }: { pagina: number; paginas: number; ir: (n: number) => void; texto: string }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <span className="text-gris">{texto}</span>
      {paginas > 1 && (
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" className="boton-borde" disabled={pagina === 0} onClick={() => ir(pagina - 1)}>Anterior</button>
          <span>{pagina + 1} de {paginas}</span>
          <button type="button" className="boton-borde" disabled={pagina + 1 >= paginas} onClick={() => ir(pagina + 1)}>Siguiente</button>
        </div>
      )}
    </div>
  );
}
