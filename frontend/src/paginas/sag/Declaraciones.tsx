import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Espera } from '../../componentes/Aviso';
import Estado, { Marca } from '../../componentes/Estado';
import type { Tramite } from '../../tipos';
import { corta, nombreTramite } from '../../util/textos';
import { useDatos } from '../../util/useDatos';

export default function Declaraciones() {
  const { datos, error, recargar } = useDatos<Tramite[]>('/sag/declaraciones');
  const [pendientes, setPendientes] = useState(true);
  if (!datos) return <Espera error={error} reintentar={recargar} />;
  const lista = datos.filter((t) => (t.estado === 'PENDIENTE') === pendientes);
  return (
    <>
      <h1 className="titulo">Declaraciones juradas</h1>
      <div role="group" aria-label="Mostrar" className="mt-7 flex gap-7 border-b border-tinta">
        {[true, false].map((valor) => (
          <button
            key={String(valor)}
            type="button"
            aria-pressed={pendientes === valor}
            onClick={() => setPendientes(valor)}
            className="border-b-3 border-transparent py-3 text-lg text-gris aria-pressed:border-rojo aria-pressed:font-bold aria-pressed:text-tinta"
          >
            {valor ? 'Por revisar' : 'Revisadas'}
          </button>
        ))}
      </div>
      <ul>
        {lista.map((t) => (
          <li key={t.folio} className="border-b border-linea">
            <Link to={`/sag/declaraciones/${t.folio}`} className="flex justify-between gap-4 py-4.5 hover:bg-fondo">
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <strong className="text-xl font-bold">{nombreTramite(t)}</strong>
                <span className="text-gris">{t.pasajero}, llega el {corta(t.fecha)}</span>
              </span>
              <span className="shrink-0 text-right">
                {pendientes
                  ? <Marca tono={t.certificado ? 'bien' : 'mal'}>{t.certificado ? 'Con certificado' : 'Sin certificado'}</Marca>
                  : <Estado valor={t.estado} />}
                <span className="block text-gris">{t.folio}</span>
              </span>
            </Link>
          </li>
        ))}
        {!lista.length && <li className="py-8 text-lg text-gris">{pendientes ? 'No hay declaraciones por revisar.' : 'Todavía no hay declaraciones revisadas.'}</li>}
      </ul>
    </>
  );
}
