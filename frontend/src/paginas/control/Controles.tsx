import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Espera } from '../../componentes/Aviso';
import { Marca } from '../../componentes/Estado';
import type { Control } from '../../tipos';
import { documento, momento } from '../../util/textos';
import { useDatos } from '../../util/useDatos';

const TAREAS = [
  { a: 'identidad', texto: 'Validar identidad' },
  { a: 'menor', texto: 'Registrar a un menor' },
  { a: 'notarial', texto: 'Verificar permiso notarial' },
  { a: 'tramite', texto: 'Revisar un trámite' },
];

export default function Controles() {
  const { datos, error, recargar } = useDatos<Control[]>('/control');
  return (
    <>
      <h1 className="titulo">¿Qué va a controlar?</h1>
      <ul className="mt-8 border-t border-tinta">
        {TAREAS.map((t) => (
          <li key={t.a} className="border-b border-tinta">
            <Link to={t.a} className="flex min-h-16 items-center justify-between gap-4 text-xl font-bold hover:text-azul">
              {t.texto} <ArrowRight aria-hidden className="size-6" />
            </Link>
          </li>
        ))}
      </ul>
      <h2 className="mt-10 text-xl font-bold">Sus últimos controles</h2>
      {!datos ? <Espera error={error} reintentar={recargar} /> : (
        <ul className="mt-2">
          {datos.map((c) => (
            <li key={c.id} className="flex justify-between gap-4 border-b border-linea py-3">
              <span><strong className="block">{c.nombre}</strong><span className="text-gris">{documento(c.documento)}</span></span>
              <span className="text-right"><Marca tono={c.aprobado ? 'bien' : 'mal'}>{c.aprobado ? 'En regla' : 'Con alerta'}</Marca><span className="block text-gris">{momento(c.fecha)}</span></span>
            </li>
          ))}
          {!datos.length && <li className="py-6 text-gris">Todavía no hace ningún control.</li>}
        </ul>
      )}
    </>
  );
}
