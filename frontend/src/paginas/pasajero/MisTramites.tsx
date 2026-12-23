import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Espera } from '../../componentes/Aviso';
import Estado from '../../componentes/Estado';
import type { Tramite } from '../../tipos';
import { pedir } from '../../util/api';
import { nombreTramite } from '../../util/textos';
import { useDatos } from '../../util/useDatos';

const PESTANAS = {
  Enviados: { estados: ['PENDIENTE', 'APROBADO', 'RECHAZADO'], vacio: 'Todavía no envía ningún trámite.' },
  Borradores: { estados: ['BORRADOR'], vacio: 'No tiene borradores guardados.' },
};

const rutaBorrador = (t: Tramite) => `/nuevo/${t.tipo.toLowerCase()}/${t.folio}`;

export default function MisTramites() {
  const { datos, setDatos, error, recargar } = useDatos<Tramite[]>('/pasajero/tramites');
  const [pestana, setPestana] = useState<keyof typeof PESTANAS>('Enviados');
  const [porBorrar, setPorBorrar] = useState('');

  const borrar = async (folio: string) => {
    await pedir(`/pasajero/tramites/${folio}`, 'DELETE');
    setDatos((datos ?? []).filter((t) => t.folio !== folio));
    setPorBorrar('');
  };

  const { estados, vacio } = PESTANAS[pestana];
  const lista = (datos ?? []).filter((t) => estados.includes(t.estado));

  return (
    <>
      <h1 className="titulo">Mis trámites</h1>
      <div role="group" aria-label="Mostrar" className="mt-7 flex gap-7 border-b border-tinta">
        {(Object.keys(PESTANAS) as (keyof typeof PESTANAS)[]).map((p) => (
          <button
            key={p}
            type="button"
            aria-pressed={pestana === p}
            onClick={() => setPestana(p)}
            className="border-b-3 border-transparent py-3 text-lg text-gris aria-pressed:border-rojo aria-pressed:font-bold aria-pressed:text-tinta"
          >
            {p}
          </button>
        ))}
      </div>
      {!datos ? <Espera error={error} reintentar={recargar} /> : (
        <ul className="flex-1">
          {lista.map((t) => (
            <li key={t.folio} className="border-b border-linea">
              <Link to={t.estado === 'BORRADOR' ? rutaBorrador(t) : `/tramites/${t.folio}`} className="flex flex-col gap-1 py-4.5 hover:bg-fondo">
                <strong className="text-xl font-bold">{nombreTramite(t)}</strong>
                <span className="flex justify-between gap-4"><span className="text-gris">{t.folio}</span><Estado valor={t.estado} /></span>
              </Link>
              {t.motivo && <p className="-mt-1 pb-4 leading-relaxed text-gris">{t.motivo}</p>}
              {t.estado === 'BORRADOR' && (
                <div className="flex gap-6 pb-3">
                  <Link to={rutaBorrador(t)} className="enlace py-2">Continuar</Link>
                  {porBorrar === t.folio
                    ? <button type="button" className="py-2 font-bold text-mal" onClick={() => borrar(t.folio)}>Sí, eliminar</button>
                    : <button type="button" className="py-2 font-semibold" onClick={() => setPorBorrar(t.folio)}>Eliminar</button>}
                </div>
              )}
            </li>
          ))}
          {!lista.length && <li className="py-8 text-lg text-gris">{vacio}</li>}
        </ul>
      )}
      <Link to="/nuevo" className="boton mt-8 min-h-14 md:self-start md:pr-6">Iniciar un trámite <ArrowRight aria-hidden className="size-5" /></Link>
    </>
  );
}
