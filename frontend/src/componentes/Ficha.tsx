import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

export type Dato = { icono: LucideIcon; nombre: string; valor: ReactNode; nota?: string };

export default function Ficha({ datos }: { datos: Dato[] }) {
  return (
    <dl className="mt-6 grid grid-cols-[repeat(auto-fit,minmax(min(8.5rem,100%),1fr))] md:grid-cols-3 gap-x-6 gap-y-5">
      {datos.map(({ icono: Icono, nombre, valor, nota }) => (
        <div key={nombre} className="border-t-2 border-tinta pt-2.5">
          <dt className="flex items-center gap-2 text-gris"><Icono aria-hidden className="size-4.5 shrink-0" /> {nombre}</dt>
          <dd className="mt-0.5 text-lg leading-snug font-bold wrap-anywhere">{valor}</dd>
          {nota && <dd className="text-gris">{nota}</dd>}
        </div>
      ))}
    </dl>
  );
}
