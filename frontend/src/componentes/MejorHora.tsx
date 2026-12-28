import type { Esperas } from '../tipos';
import { useDatos } from '../util/useDatos';
import Barras from './Barras';

const reloj = (hora: number) => `${String(hora).padStart(2, '0')}:00`;

export default function MejorHora({ paso, fecha }: { paso: string; fecha: string }) {
  const { datos } = useDatos<Esperas>(`/esperas?${new URLSearchParams({ paso, fecha })}`);
  if (!datos?.horas?.length) return null;
  const orden = [...datos.horas].sort((a, b) => a.minutos - b.minutos);
  const menos = orden[0];
  const mas = orden[orden.length - 1];
  return (
    <section className="bg-fondo p-5">
      <h2 className="text-xl font-bold">A qué hora conviene cruzar</h2>
      <p className="mt-1 mb-4">
        La menor espera suele ser a las <strong>{reloj(menos.hora)}</strong>, unos {menos.minutos} minutos. La mayor, a las <strong>{reloj(mas.hora)}</strong>, unos {mas.minutos}.
      </p>
      <Barras puntos={datos.horas.map((h) => ({ etiqueta: reloj(h.hora), total: h.minutos }))} nombre={`Minutos de espera estimados en ${paso}`} />
      <p className="mt-2 text-sm text-gris">Estimado con los cruces de los últimos 60 días. El día del viaje puede ser distinto.</p>
    </section>
  );
}
