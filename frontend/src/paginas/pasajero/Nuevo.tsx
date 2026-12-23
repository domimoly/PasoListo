import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const OPCIONES = [
  { a: '/nuevo/vehiculo', titulo: 'Voy a cruzar en un vehículo', detalle: 'Permiso de salida o ingreso temporal, hasta 179 días.' },
  { a: '/nuevo/sag', titulo: 'Llevo animales o alimentos', detalle: 'Declaración jurada para el SAG: mascotas, frutas, carnes, semillas y otros.' },
  { a: '/nuevo/menor', titulo: 'Viajo con un menor de edad', detalle: 'Registro de entrada o salida y permiso notarial, si lo necesita.' },
];

export default function Nuevo() {
  return (
    <>
      <h1 className="titulo">¿Qué necesita declarar?</h1>
      <ul className="mt-8 border-t border-tinta">
        {OPCIONES.map((o) => (
          <li key={o.a} className="border-b border-tinta">
            <Link to={o.a} className="group flex items-center justify-between gap-6 py-6">
              <span className="flex flex-col gap-1.5">
                <strong className="text-2xl font-bold group-hover:text-azul">{o.titulo}</strong>
                <span className="text-lg text-gris">{o.detalle}</span>
              </span>
              <ArrowRight aria-hidden className="size-7 shrink-0" />
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-gris">Si no alcanza a terminar, puede guardar un borrador y seguir después.</p>
    </>
  );
}
