import { useState } from 'react';
import { ArrowRight, CalendarClock, Clock, Files, Globe, History, IdCard, Pencil, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Espera } from '../../componentes/Aviso';
import Estado from '../../componentes/Estado';
import Ficha from '../../componentes/Ficha';
import Icono, { dibujoTramite } from '../../componentes/Icono';
import Titulo from '../../componentes/Titulo';
import type { Tramite, Usuario } from '../../tipos';
import { pedir } from '../../util/api';
import { useSesion } from '../../util/sesion';
import { corta, dia, documento, momento, nombreTramite } from '../../util/textos';
import { useDatos } from '../../util/useDatos';

const PESTANAS = {
  Enviados: { estados: ['PENDIENTE', 'APROBADO', 'RECHAZADO'], vacio: 'Todavía no envía ningún trámite.' },
  Borradores: { estados: ['BORRADOR'], vacio: 'No tiene borradores guardados.' },
};

const rutaBorrador = (t: Tramite) => `/nuevo/${t.tipo.toLowerCase()}/${t.folio}`;

function Cuenta({ tramites }: { tramites: Tramite[] }) {
  const sesion = useSesion().sesion!;
  const { datos: cuenta } = useDatos<Usuario>('/cuenta');
  const hoy = new Date().toLocaleDateString('sv');
  const enviados = tramites.filter((t) => t.estado !== 'BORRADOR');
  const [ultimo] = enviados;
  const [proximo] = enviados.filter((t) => t.fecha && t.fecha >= hoy && t.estado !== 'RECHAZADO').sort((a, b) => a.fecha!.localeCompare(b.fecha!));
  const enRevision = enviados.filter((t) => t.estado === 'PENDIENTE').length;
  return (
    <Ficha datos={[
      { icono: IdCard, nombre: 'Documento', valor: documento(sesion.documento) },
      { icono: Globe, nombre: 'Nacionalidad', valor: sesion.nacionalidad },
      { icono: Files, nombre: 'Última solicitud', valor: ultimo?.folio ?? 'Ninguna', nota: ultimo && momento(ultimo.creado) },
      { icono: CalendarClock, nombre: 'Próximo cruce', valor: proximo ? dia(proximo.fecha) : 'Sin fecha', nota: proximo?.paso ?? undefined },
      { icono: Clock, nombre: 'En revisión', valor: `${enRevision} de ${enviados.length}` },
      { icono: History, nombre: 'Último acceso', valor: cuenta?.accesoAnterior ? momento(cuenta.accesoAnterior) : 'Primera vez' },
    ]} />
  );
}

export default function MisTramites() {
  const { datos, setDatos, error, recargar } = useDatos<Tramite[]>('/pasajero/tramites');
  const [pestana, setPestana] = useState<keyof typeof PESTANAS>('Enviados');
  const [porBorrar, setPorBorrar] = useState('');

  const borrar = async (folio: string) => {
    await pedir(`/pasajero/tramites/${folio}`, 'DELETE');
    setDatos((datos ?? []).filter((t) => t.folio !== folio));
    setPorBorrar('');
  };

  const { estados, vacio } = PESTANAS[pestana];
  const lista = (datos ?? []).filter((t) => estados.includes(t.estado));

  return (
    <>
      <Titulo>Mis trámites</Titulo>
      {datos && <Cuenta tramites={datos} />}
      <div role="group" aria-label="Mostrar" className="mt-7 flex flex-wrap gap-x-7 border-b border-tinta">
        {(Object.keys(PESTANAS) as (keyof typeof PESTANAS)[]).map((p) => (
          <button
            key={p}
            type="button"
            aria-pressed={pestana === p}
            onClick={() => setPestana(p)}
            className="border-b-3 border-transparent py-3 text-lg text-gris aria-pressed:border-rojo aria-pressed:font-bold aria-pressed:text-tinta"
          >
            {p}
          </button>
        ))}
      </div>
      {!datos ? <Espera error={error} reintentar={recargar} /> : (
        <ul className="flex-1">
          {lista.map((t) => (
            <li key={t.folio} className="border-b border-linea">
              <Link to={t.estado === 'BORRADOR' ? rutaBorrador(t) : `/tramites/${t.folio}`} className="group flex gap-4 py-4.5">
                <Icono de={dibujoTramite(t)} />
                <span className="flex min-w-0 flex-1 flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
                  <strong className="text-xl leading-tight font-bold group-hover:text-azul">{nombreTramite(t)}</strong>
                  <Estado valor={t.estado} />
                  <span className="basis-full text-gris">{t.folio}. {t.estado === 'BORRADOR' ? 'Guardado' : 'Enviado'} {momento(t.creado)}</span>
                  {t.paso && <span className="basis-full text-gris">{t.cruce ?? 'Cruce'} por {t.paso}, <span className="whitespace-nowrap">{corta(t.fecha).toLowerCase()}</span></span>}
                </span>
              </Link>
              {t.motivo && <p className="-mt-1 pb-4 pl-16 leading-relaxed">{t.motivo}</p>}
              {t.estado === 'BORRADOR' && (
                <div className="flex flex-wrap gap-x-6 pb-3 pl-16">
                  <Link to={rutaBorrador(t)} className="enlace flex items-center gap-2 py-2"><Pencil aria-hidden className="size-4.5" /> Continuar</Link>
                  {porBorrar === t.folio
                    ? <button type="button" className="flex items-center gap-2 py-2 font-bold text-mal" onClick={() => borrar(t.folio)}><Trash2 aria-hidden className="size-4.5" /> Sí, eliminar</button>
                    : <button type="button" className="flex items-center gap-2 py-2 font-semibold" onClick={() => setPorBorrar(t.folio)}><Trash2 aria-hidden className="size-4.5" /> Eliminar</button>}
                </div>
              )}
            </li>
          ))}
          {!lista.length && <li className="py-8 text-lg text-gris">{vacio}</li>}
        </ul>
      )}
      <Link to="/nuevo" className="boton mt-8 min-h-14 md:self-start md:pr-6">Iniciar un trámite <ArrowRight aria-hidden className="size-5" /></Link>
    </>
  );
}
