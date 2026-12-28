import { useEffect, useState } from 'react';
import { ArrowUpRight, Check, TriangleAlert } from 'lucide-react';
import { useOutletContext } from 'react-router-dom';
import Aviso, { CargarMas, Espera } from '../../componentes/Aviso';
import Estado from '../../componentes/Estado';
import Icono from '../../componentes/Icono';
import Titulo from '../../componentes/Titulo';
import type { Alerta, Novedades } from '../../tipos';
import { pedir } from '../../util/api';
import { useSesion } from '../../util/sesion';
import { momento } from '../../util/textos';
import { usePartes } from '../../util/usePartes';

const ACCIONES = ['Decomiso', 'Destrucción', 'Presentó el certificado'];

export default function Alertas() {
  const { datos, error, hayMas, recargar, cargarMas } = usePartes<Alerta>('/sag/alertas', (a) => a.id);
  const { abiertas, sinResolver, ultima } = useOutletContext<Novedades | null>() ?? {};
  const supervisor = useSesion().sesion?.supervisor;
  const [abierta, setAbierta] = useState<number | null>(null);
  const [fallo, setFallo] = useState('');
  useEffect(() => { if (datos) recargar(); }, [abiertas, sinResolver, ultima]);

  if (!datos) return <Espera error={error} reintentar={recargar} />;

  const enviar = (ruta: string, cuerpo?: object) => pedir(`/sag/alertas/${ruta}`, 'POST', cuerpo).then(
    () => { setAbierta(null); setFallo(''); return recargar(); },
    (e: Error) => setFallo(e.message),
  );

  const orden = [...datos].sort((a, b) => Number(a.estado === 'RESUELTA') - Number(b.estado === 'RESUELTA'));
  return (
    <>
      <Titulo>Alertas de riesgo</Titulo>
      {fallo && <div className="mt-5"><Aviso>{fallo}</Aviso></div>}
      <ul className="mt-7 border-t border-tinta">
        {orden.map((a) => (
          <li key={a.id} className="flex gap-4 border-b border-tinta py-5">
            <Icono de={a.estado === 'RESUELTA' ? Check : TriangleAlert} grave={a.estado === 'ABIERTA'} />
            <div className="flex min-w-0 flex-1 flex-col gap-2">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4">
              <h2 className="text-2xl font-bold">{a.titulo}</h2>
              <Estado valor={a.estado} />
            </div>
            <p className="text-lg leading-snug">{a.detalle}</p>
            <p className="text-gris">
              <strong className={a.nivel === 'ALTA' ? 'text-mal' : 'text-azul'}>Riesgo {a.nivel === 'ALTA' ? 'alto' : 'medio'}</strong>. {a.pasajero}, {a.paso}. {a.folio}, {momento(a.creada)}
            </p>
            {a.resolucion && <p className="font-semibold">{a.resolucion}, por {a.resueltaPor}</p>}
            {a.estado === 'ESCALADA' && !supervisor && <p className="font-semibold">La resuelve el supervisor regional.</p>}
            {(a.estado === 'ABIERTA' || (a.estado === 'ESCALADA' && supervisor)) && (abierta === a.id ? (
              <div className="mt-2 flex flex-wrap gap-2">
                {ACCIONES.map((accion) => <button key={accion} type="button" className="boton-borde" onClick={() => enviar(`${a.id}/resolver`, { accion })}>{accion}</button>)}
                <button type="button" className="px-3 font-semibold" onClick={() => setAbierta(null)}>Cancelar</button>
              </div>
            ) : (
              <div className="mt-2 flex flex-wrap gap-2">
                <button type="button" className="boton" onClick={() => setAbierta(a.id)}>Resolver</button>
                {a.estado === 'ABIERTA' && <button type="button" className="boton-borde max-w-full wrap-anywhere" onClick={() => enviar(`${a.id}/escalar`)}>Escalar al supervisor <ArrowUpRight aria-hidden className="size-5" /></button>}
              </div>
            ))}
            </div>
          </li>
        ))}
        {!orden.length && <li className="py-8 text-lg text-gris">No hay alertas.</li>}
      </ul>
      {hayMas && <CargarMas error={error} alPedir={cargarMas} />}
    </>
  );
}
