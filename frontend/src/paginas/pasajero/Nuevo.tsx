import { ArrowRight, Baby, Car, PawPrint } from 'lucide-react';
import { Link } from 'react-router-dom';
import Icono from '../../componentes/Icono';
import Titulo from '../../componentes/Titulo';

const OPCIONES = [
  { a: '/nuevo/vehiculo', icono: Car, titulo: 'Voy a cruzar en un vehículo', detalle: 'Permiso de salida o ingreso temporal, hasta 179 días.' },
  { a: '/nuevo/sag', icono: PawPrint, titulo: 'Llevo animales o alimentos', detalle: 'Declaración jurada para el SAG: mascotas, frutas, carnes, semillas y otros.' },
  { a: '/nuevo/menor', icono: Baby, titulo: 'Viajo con un menor de edad', detalle: 'Registro de entrada o salida y permiso notarial, si lo necesita.' },
];

export default function Nuevo() {
  return (
    <>
      <Titulo>¿Qué necesita declarar?</Titulo>
      <ul className="mt-8 border-t border-tinta">
        {OPCIONES.map((o) => (
          <li key={o.a} className="border-b border-tinta">
            <Link to={o.a} className="group flex items-center gap-4 py-6 sm:gap-5">
              <Icono de={o.icono} />
              <span className="flex min-w-0 flex-1 flex-col gap-1.5 wrap-anywhere">
                <strong className="text-2xl font-bold group-hover:text-azul">{o.titulo}</strong>
                <span className="text-lg text-gris">{o.detalle}</span>
              </span>
              <ArrowRight aria-hidden className="size-7 shrink-0 max-sm:size-5" />
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-gris">Si no alcanza a terminar, puede guardar un borrador y seguir después.</p>
    </>
  );
}
