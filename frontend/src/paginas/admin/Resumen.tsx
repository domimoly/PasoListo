import type { ReactNode } from 'react';
import { ArrowRight, Car, FileText, Router, Search, TriangleAlert, Truck, type LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Espera } from '../../componentes/Aviso';
import Barras, { Reparto } from '../../componentes/Barras';
import { nombreEstado } from '../../componentes/Estado';
import Titulo from '../../componentes/Titulo';
import type { Resumen as Datos } from '../../tipos';
import { hora, numero, ROLES } from '../../util/textos';
import { useDatos } from '../../util/useDatos';

const HOY = new Intl.DateTimeFormat('es-CL', { weekday: 'long', day: 'numeric', month: 'long' });

function Cifra({ icono: Icono, valor, nombre, nota }: { icono: LucideIcon; valor: ReactNode; nombre: string; nota?: string }) {
  return (
    <div className="min-w-[min(10rem,100%)] flex-1 border-t-2 border-tinta pt-2">
      <dt className="flex items-center gap-2 text-gris"><Icono aria-hidden className="size-5 shrink-0" /> {nombre}</dt>
      <dd className="text-4xl font-extrabold tracking-tight">{valor}</dd>
      {nota && <dd className="text-gris">{nota}</dd>}
    </div>
  );
}

export default function Resumen() {
  const { datos: r, error, recargar } = useDatos<Datos>('/admin/resumen', 30);
  if (!r) return <div className="px-6 py-8 lg:px-9"><Titulo>Resumen</Titulo><Espera error={error} reintentar={recargar} /></div>;

  const pendientes = [
    { a: 'alertas', icono: TriangleAlert, total: r.alertas, uno: 'alerta sin resolver', varios: 'alertas sin resolver' },
    { a: 'transitos', icono: Search, total: r.enInspeccion, uno: 'tránsito en inspección', varios: 'tránsitos en inspección' },
    { a: 'vehiculos', icono: Car, total: r.vehiculosPendientes, uno: 'vehículo por revisar', varios: 'vehículos por revisar' },
    { a: 'declaraciones', icono: FileText, total: r.declaracionesPendientes, uno: 'declaración SAG por revisar', varios: 'declaraciones SAG por revisar' },
    { a: 'dispositivos', icono: Router, total: r.dispositivos - r.dispositivosEnLinea, uno: 'dispositivo sin respuesta', varios: 'dispositivos sin respuesta' },
  ].filter((p) => p.total > 0);
  const diferencia = r.transitosHoy - r.transitosAyer;

  return (
    <div className="flex flex-col gap-10 px-6 py-8 lg:px-9">
      <div>
        <Titulo>Resumen</Titulo>
        <p className="mt-3 text-lg text-gris first-letter:uppercase">{HOY.format(new Date())}. Se actualiza cada 30 segundos.</p>
      </div>
      <dl className="flex flex-wrap gap-6">
        <Cifra icono={Truck} valor={numero(r.transitosHoy)} nombre="Tránsitos hoy" nota={diferencia === 0 ? 'Igual que ayer a esta hora' : `${Math.abs(diferencia)} ${diferencia > 0 ? 'más' : 'menos'} que ayer a esta hora`} />
        <Cifra icono={Search} valor={numero(r.enInspeccion)} nombre="En inspección" />
        <Cifra icono={TriangleAlert} valor={numero(r.alertas)} nombre="Alertas abiertas" />
        <Cifra icono={Router} valor={`${r.dispositivosEnLinea} de ${r.dispositivos}`} nombre="Dispositivos en línea" />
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
                  <p.icono aria-hidden className="size-5 shrink-0" />
                  <strong className="min-w-7 text-2xl font-extrabold">{p.total}</strong>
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
