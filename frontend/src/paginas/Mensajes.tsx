import { Link } from 'react-router-dom';
import { Espera } from '../componentes/Aviso';
import type { Correo } from '../tipos';
import { momento } from '../util/textos';
import { useDatos } from '../util/useDatos';

export default function Mensajes() {
  const { datos, error, recargar } = useDatos<Correo[]>('/cuenta/mensajes');
  return (
    <>
      <h1 className="titulo">Mensajes</h1>
      {!datos ? <Espera error={error} reintentar={recargar} /> : (
        <>
          <p className="mt-3 text-lg text-gris">{datos.length ? `Copia de los correos enviados a ${datos[0].para}` : 'Todavía no tiene mensajes.'}</p>
          <ul className="mt-7 border-t border-tinta">
            {datos.map((c) => (
              <li key={c.id} className="border-b border-linea py-4.5">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <h2 className="text-xl font-bold">{c.asunto}</h2>
                  <span className="text-gris">{momento(c.fecha)}</span>
                </div>
                <p className="mt-1 max-w-2xl leading-relaxed">{c.texto}</p>
                {c.enlace && <Link to={c.enlace} className="enlace inline-block py-1.5">Abrir</Link>}
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
