import { useState } from 'react';
import { BadgeCheck, CalendarClock, FileText, History, IdCard, TriangleAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Espera } from '../../componentes/Aviso';
import Estado, { Marca } from '../../componentes/Estado';
import Ficha from '../../componentes/Ficha';
import Icono, { dibujoTramite } from '../../componentes/Icono';
import type { Alerta, Tramite, Usuario } from '../../tipos';
import { useSesion } from '../../util/sesion';
import { corta, documento, momento, nombreTramite, numero } from '../../util/textos';
import { useDatos } from '../../util/useDatos';

function MiTurno({ declaraciones }: { declaraciones: Tramite[] }) {
  const { supervisor, documento: propio } = useSesion().sesion!;
  const { datos: alertas } = useDatos<Alerta[]>('/sag/alertas');
  const { datos: cuenta } = useDatos<Usuario>('/cuenta');
  if (!alertas || !cuenta) return null;
  const [ultima] = declaraciones;
  return (
    <Ficha datos={[
      { icono: BadgeCheck, nombre: 'Cargo', valor: supervisor ? 'Supervisor regional' : 'Inspector SAG' },
      { icono: IdCard, nombre: 'Documento', valor: documento(propio) },
      { icono: FileText, nombre: 'Por revisar', valor: numero(declaraciones.filter((t) => t.estado === 'PENDIENTE').length) },
      { icono: TriangleAlert, nombre: 'Alertas sin resolver', valor: numero(alertas.filter((a) => a.estado !== 'RESUELTA').length) },
      { icono: CalendarClock, nombre: 'Última declaración', valor: ultima?.folio ?? 'Ninguna', nota: ultima && momento(ultima.creado) },
      { icono: History, nombre: 'Último acceso', valor: cuenta.accesoAnterior ? momento(cuenta.accesoAnterior) : 'Primera vez' },
    ]} />
  );
}

export default function Declaraciones() {
  const { datos, error, recargar } = useDatos<Tramite[]>('/sag/declaraciones');
  const [pendientes, setPendientes] = useState(true);
  if (!datos) return <Espera error={error} reintentar={recargar} />;
  const lista = datos.filter((t) => (t.estado === 'PENDIENTE') === pendientes);
  return (
    <>
      <h1 className="titulo">Declaraciones juradas</h1>
      <MiTurno declaraciones={datos} />
      <div role="group" aria-label="Mostrar" className="mt-7 flex flex-wrap gap-x-7 border-b border-tinta">
        {[true, false].map((valor) => (
          <button
            key={String(valor)}
            type="button"
            aria-pressed={pendientes === valor}
            onClick={() => setPendientes(valor)}
            className="border-b-3 border-transparent py-3 text-lg text-gris aria-pressed:border-rojo aria-pressed:font-bold aria-pressed:text-tinta"
          >
            {valor ? 'Por revisar' : 'Revisadas'}
          </button>
        ))}
      </div>
      <ul>
        {lista.map((t) => (
          <li key={t.folio} className="border-b border-linea">
            <Link to={`/sag/declaraciones/${t.folio}`} className="group flex gap-4 py-4.5">
              <Icono de={dibujoTramite(t)} grave={pendientes && !t.certificado} />
              <span className="flex min-w-0 flex-1 flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
                <strong className="text-xl leading-tight font-bold group-hover:text-azul">{nombreTramite(t)}</strong>
                {pendientes
                  ? <Marca tono={t.certificado ? 'bien' : 'mal'}>{t.certificado ? 'Con certificado' : 'Sin certificado'}</Marca>
                  : <Estado valor={t.estado} />}
                <span className="basis-full text-gris">{t.folio}. Enviado {momento(t.creado)}</span>
                <span className="basis-full text-gris">{t.pasajero}, desde {t.paisOrigen}. Llega el <span className="whitespace-nowrap">{corta(t.fecha)}</span> por {t.paso}</span>
              </span>
            </Link>
          </li>
        ))}
        {!lista.length && <li className="py-8 text-lg text-gris">{pendientes ? 'No hay declaraciones por revisar.' : 'Todavía no hay declaraciones revisadas.'}</li>}
      </ul>
    </>
  );
}
