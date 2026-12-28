import type { ReactNode } from 'react';

export default function Aviso({ tono = 'mal', children }: { tono?: 'mal' | 'ok' | 'azul'; children: ReactNode }) {
  const color = { mal: 'border-rojo text-mal', ok: 'border-acento', azul: 'border-acento' }[tono];
  return <div role={tono === 'mal' ? 'alert' : 'status'} className={`border-2 bg-campo px-4 py-3 font-medium ${color}`}>{children}</div>;
}

export function Espera({ error, reintentar }: { error: string; reintentar: () => void }) {
  if (!error) return <p role="status" className="py-8 text-gris">Cargando…</p>;
  return (
    <div className="flex flex-col items-start gap-4 py-6">
      <Aviso>{error}</Aviso>
      <button type="button" className="boton-borde" onClick={reintentar}>Volver a intentar</button>
    </div>
  );
}

export function CargarMas({ error, alPedir }: { error: string; alPedir: () => void }) {
  return (
    <div className="mt-6 flex flex-col items-start gap-4">
      {error && <Aviso>{error}</Aviso>}
      <button type="button" className="boton-borde" onClick={alPedir}>Cargar más antiguas</button>
    </div>
  );
}

export function Datos({ filas }: { filas: [string, ReactNode][] }) {
  return (
    <dl>
      {filas.map(([nombre, valor]) => (
        <div key={nombre} className="flex flex-wrap justify-between gap-x-6 border-b border-linea py-2.5">
          <dt className="text-gris">{nombre}</dt>
          <dd className="ml-auto text-right font-semibold wrap-anywhere">{valor}</dd>
        </div>
      ))}
    </dl>
  );
}
