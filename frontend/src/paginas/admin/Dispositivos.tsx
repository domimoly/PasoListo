import { useState } from 'react';
import Aviso, { Espera } from '../../componentes/Aviso';
import Estado from '../../componentes/Estado';
import Titulo from '../../componentes/Titulo';
import type { Dispositivo } from '../../tipos';
import { pedir } from '../../util/api';
import { momento, PASOS } from '../../util/textos';
import { useDatos } from '../../util/useDatos';

const ACCIONES = [['probar', 'Probar'], ['calibrar', 'Calibrar'], ['reiniciar', 'Reiniciar']];

export default function Dispositivos() {
  const { datos, setDatos, error, recargar } = useDatos<Dispositivo[]>('/admin/dispositivos');
  const [paso, setPaso] = useState('');
  const [aviso, setAviso] = useState<{ bien: boolean; texto: string } | null>(null);

  if (!datos) return <div className="px-6 py-8 lg:px-9"><Titulo>Dispositivos</Titulo><Espera error={error} reintentar={recargar} /></div>;

  const usar = (d: Dispositivo, accion: string) => pedir<Dispositivo>(`/admin/dispositivos/${d.id}/${accion}`, 'POST').then(
    (n) => { setDatos(datos.map((x) => (x.id === n.id ? n : x))); setAviso({ bien: true, texto: `${n.nombre} de ${n.paso} respondió en ${n.latencia} ms.` }); },
    (e: Error) => setAviso({ bien: false, texto: e.message }),
  );

  const caidos = datos.filter((d) => d.estado === 'SIN_RESPUESTA').length;
  return (
    <div className="flex flex-col gap-7 px-6 py-8 lg:px-9">
      <div>
        <Titulo>Dispositivos</Titulo>
        <p className="mt-3 text-lg text-gris">{datos.length - caidos} de {datos.length} en línea. Básculas, cámaras y lectores simulados.</p>
      </div>
      <label className="flex w-60 max-w-full flex-col gap-1.5 font-semibold">Paso
        <select className="entrada font-normal" value={paso} onChange={(e) => setPaso(e.target.value)}>
          <option value="">Todos</option>{PASOS.map((p) => <option key={p}>{p}</option>)}
        </select>
      </label>
      {aviso && <Aviso tono={aviso.bien ? 'ok' : 'mal'}>{aviso.texto}</Aviso>}
      {PASOS.filter((p) => !paso || p === paso).map((p) => (
        <section key={p}>
          <h2 className="border-b-2 border-tinta pb-2 text-xl font-bold">{p}</h2>
          <ul>
            {datos.filter((d) => d.paso === p).map((d) => (
              <li key={d.id} className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-linea py-3">
                <strong className="min-w-44 flex-1">{d.nombre}</strong>
                <span className="w-36"><Estado valor={d.estado} /></span>
                <span className="w-44 text-gris">{d.estado === 'SIN_RESPUESTA' ? `Desde ${momento(d.senal)}` : `${d.latencia} ms`}</span>
                <span className="flex gap-5">
                  {ACCIONES.map(([accion, nombre]) => (
                    <button key={accion} type="button" className="enlace min-h-11" aria-label={`${nombre} ${d.nombre} de ${d.paso}`} onClick={() => usar(d, accion)}>{nombre}</button>
                  ))}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
