import { CircleCheck, CircleX, FileText, KeyRound, Mail, Send, TriangleAlert, UserCheck, type LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Espera } from '../componentes/Aviso';
import Icono from '../componentes/Icono';
import Titulo from '../componentes/Titulo';
import type { Correo } from '../tipos';
import { momento } from '../util/textos';
import { useDatos } from '../util/useDatos';

const DIBUJOS: [string, LucideIcon][] = [
  ['Aprobamos', CircleCheck], ['Rechazamos', CircleX], ['Recibimos', Send], ['Cambió', KeyRound],
  ['Su cuenta', UserCheck], ['Nueva declaración', FileText], ['Alerta', TriangleAlert],
];

const dibujo = (asunto: string) => DIBUJOS.find(([inicio]) => asunto.startsWith(inicio))?.[1] ?? Mail;

export default function Mensajes() {
  const { datos, error, recargar } = useDatos<Correo[]>('/cuenta/mensajes');
  return (
    <>
      <Titulo>Mensajes</Titulo>
      {!datos ? <Espera error={error} reintentar={recargar} /> : (
        <>
          <p className="mt-3 text-lg text-gris">{datos.length ? 'Copia de los correos que le enviamos' : 'Todavía no tiene mensajes.'}</p>
          <ul className="mt-7 border-t border-tinta">
            {datos.map((c) => (
              <li key={c.id} className="flex gap-4 border-b border-linea py-4.5">
                <Icono de={dibujo(c.asunto)} />
                <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <h2 className="text-xl font-bold">{c.asunto}</h2>
                  <span className="text-gris">{momento(c.fecha)}</span>
                </div>
                <p className="mt-1 max-w-2xl leading-relaxed">{c.texto}</p>
                {c.enlace && <Link to={c.enlace} className="enlace inline-block py-1.5">Abrir</Link>}
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
