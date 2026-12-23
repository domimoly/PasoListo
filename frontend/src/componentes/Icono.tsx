import { Apple, Baby, Beef, Bird, Car, Carrot, Cat, Dog, Droplets, Milk, Package, PawPrint, Sprout, TreePine, type LucideIcon } from 'lucide-react';
import type { Tramite } from '../tipos';

const PRODUCTOS: Record<string, LucideIcon> = {
  Perro: Dog, Gato: Cat, Ave: Bird, Frutas: Apple, Verduras: Carrot, Carnes: Beef, Lácteos: Milk, Miel: Droplets, 'Semillas o plantas': Sprout, Madera: TreePine,
};

export default function Icono({ de: Dibujo, grave = false }: { de: LucideIcon; grave?: boolean }) {
  return (
    <span aria-hidden className={`grid size-[min(3rem,13vw)] shrink-0 place-items-center ${grave ? 'bg-rojo text-sobre' : 'bg-fondo text-tinta'}`}>
      <Dibujo className="size-[54%]" strokeWidth={1.75} />
    </span>
  );
}

export function dibujoTramite(t: Pick<Tramite, 'tipo' | 'categoria' | 'producto'>) {
  if (t.tipo === 'VEHICULO') return Car;
  if (t.tipo === 'MENOR') return Baby;
  return PRODUCTOS[t.producto ?? ''] ?? (t.categoria === 'Animal' ? PawPrint : Package);
}
