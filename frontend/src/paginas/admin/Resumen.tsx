import type { ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Espera } from '../../componentes/Aviso';
import Barras, { Reparto } from '../../componentes/Barras';
import { nombreEstado } from '../../componentes/Estado';
import type { Resumen as Datos } from '../../tipos';
import { hora, numero, ROLES } from '../../util/textos';
import { useDatos } from '../../util/useDatos';

const HOY = new Intl.DateTimeFormat('es-CL', { weekday: 'long', day: 'numeric', month: 'long' });

function Cifra({ valor, nombre, nota }: { valor: ReactNode; nombre: string; nota?: string }) {
  return (
    <div className="min-w-[min(10rem,100%)] flex-1 border-t-2 border-tinta pt-2">
      <dt className="text-gris">{nombre}</dt>
      <dd className="text-4xl font-extrabold tracking-tight">{valor}</dd>
      {nota && <dd className="text-gris">{nota}</dd>}
    </div>
  );
}

export default function Resumen() {
  const { datos: r, error, recargar } = useDatos<Datos>('/admin/resumen', 30);
  if (!r) return <div className="px-6 py-8 lg:px-9"><h1 className="titulo">Resumen</h1><Espera error={error} reintentar={recargar} /></div>;

  const pendientes = [
    { a: 'alertas', total: r.alertas, uno: 'alerta sin resolver', varios: 'alertas sin resolver' },
    { a: 'transitos', total: r.enInspeccion, uno: 'tránsito en inspección', varios: 'tránsitos en inspección' },
    { a: 'vehiculos', total: r.vehiculosPendientes, uno: 'vehículo por revisar', varios: 'vehículos por revisar' },
    { a: 'declaraciones', total: r.declaracionesPendientes, uno: 'declaración SAG por revisar', varios: 'declaraciones SAG por revisar' },
    { a: 'dispositivos', total: r.dispositivos - r.dispositivosEnLinea, uno: 'dispositivo sin respuesta', varios: 'dispositivos sin respuesta' },
  ].filter((p) => p.total > 0);
  const diferencia = r.transitosHoy - r.transitosAyer;

  return (
    <div className="flex flex-col gap-10 px-6 py-8 lg:px-9">
      <div>
        <h1 className="titulo">Resumen</h1>
        <p className="mt-3 text-lg text-gris first-letter:uppercase">{HOY.format(new Date())}. Se actualiza cada 30 segundos.</p>
      </div>
      <dl className="flex flex-wrap gap-6">
        <Cifra valor={numero(r.transitosHoy)} nombre="Tránsitos hoy" nota={diferencia === 0 ? 'Igual que ayer a esta hora' : `${Math.abs(diferencia)} ${diferencia > 0 ? 'más' : 'menos'} que ayer a esta hora`} />
        <Cifra valor={numero(r.enInspeccion)} nombre="En inspección" />
        <Cifra valor={numero(r.alertas)} nombre="Alertas abiertas" />
        <Cifra valor={`${r.dispositivosEnLinea} de ${r.dispositivos}`} nombre="Dispositivos en línea" />
      </dl>
      <div className="flex flex-wrap gap-x-12 gap-y-10">
        <section className="min-w-0 flex-[3_1_min(30rem,100%)]">
          <h2 className="mb-4 text-xl font-bold">Tránsitos por hora</h2>
          <Barras puntos={r.horas} nombre="Tránsitos por hora" />
        </section>
        <section className="min-w-0 flex-[2_1_min(20rem,100%)]">
          <h2 className="mb-2 text-xl font-bold">Requiere atención</h2>
          <ul className="border-t border-tinta">
            {pendientes.map((p) => (
              <li key={p.a} className="border-b border-linea">
                <Link to={p.a} className="flex min-h-12 items-center gap-3 hover:text-azul">
                  <strong className="w-9 text-2xl font-extrabold">{p.total}</strong>
                  <span className="flex-1">{p.total === 1 ? p.uno : p.varios}</span>
                  <ArrowRight aria-hidden className="size-5" />
                </Link>
              </li>
            ))}
            {!pendientes.length && <li className="py-4 text-gris">No hay nada pendiente.</li>}
          </ul>
        </section>
        <section className="min-w-0 flex-[3_1_min(30rem,100%)]">
          <h2 className="mb-2 text-xl font-bold">Actividad reciente</h2>
          <ul className="border-t border-tinta">
            {r.actividad.map((a) => (
              <li key={a.id} className="flex gap-4 border-b border-linea py-2.5">
                <span className="w-12 shrink-0 font-semibold">{hora(a.fecha)}</span>
                <span className="flex-1">{a.accion}{a.detalle && <span className="text-gris"> {a.detalle}</span>}</span>
                <span className="hidden text-gris sm:block">{a.rol ? ROLES[a.rol] : 'Sin cuenta'}</span>
              </li>
            ))}
          </ul>
        </section>
        <section className="min-w-0 flex-[2_1_min(20rem,100%)]">
          <h2 className="mb-3 text-xl font-bold">Resultado de los tránsitos de hoy</h2>
          <Reparto valores={r.estados} nombres={nombreEstado} />
        </section>
      </div>
    </div>
  );
}
