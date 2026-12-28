import { ArrowRight, Baby, ClipboardCheck, History, IdCard, MapPin, ScanLine, Search, Stamp, TriangleAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Espera } from '../../componentes/Aviso';
import { Marca } from '../../componentes/Estado';
import Ficha from '../../componentes/Ficha';
import Icono from '../../componentes/Icono';
import Titulo from '../../componentes/Titulo';
import type { Control, Turno, Usuario } from '../../tipos';
import { useSesion } from '../../util/sesion';
import { documento, momento, numero } from '../../util/textos';
import { useDatos } from '../../util/useDatos';

const TAREAS = [
  { a: 'identidad', icono: IdCard, texto: 'Validar identidad' },
  { a: 'menor', icono: Baby, texto: 'Registrar a un menor' },
  { a: 'notarial', icono: Stamp, texto: 'Verificar permiso notarial' },
  { a: 'tramite', icono: ScanLine, texto: 'Revisar un trámite' },
];

const TIPOS = { IDENTIDAD: IdCard, MENOR: Baby, NOTARIAL: Stamp };

function MiTurno() {
  const sesion = useSesion().sesion!;
  const { datos: turno } = useDatos<Turno>('/control/turno');
  const { datos: cuenta } = useDatos<Usuario>('/cuenta');
  if (!turno || !cuenta) return null;
  return (
    <Ficha datos={[
      { icono: IdCard, nombre: 'Documento', valor: documento(sesion.documento) },
      { icono: MapPin, nombre: 'Paso asignado', valor: cuenta.paso ?? 'Sin asignar' },
      { icono: ClipboardCheck, nombre: 'Controles hoy', valor: numero(turno.controles) },
      { icono: TriangleAlert, nombre: 'Con alerta hoy', valor: numero(turno.conAlerta) },
      { icono: Search, nombre: 'En inspección', valor: numero(turno.enInspeccion) },
      { icono: History, nombre: 'Último acceso', valor: cuenta.accesoAnterior ? momento(cuenta.accesoAnterior) : 'Primera vez' },
    ]} />
  );
}

export default function Controles() {
  const { datos, error, recargar } = useDatos<Control[]>('/control');
  return (
    <>
      <Titulo>¿Qué va a controlar?</Titulo>
      <MiTurno />
      <ul className="mt-8 border-t border-tinta">
        {TAREAS.map((t) => (
          <li key={t.a} className="border-b border-tinta">
            <Link to={t.a} className="flex items-center gap-4 py-3 text-xl font-bold hover:text-azul">
              <Icono de={t.icono} /> <span className="min-w-0 flex-1 wrap-anywhere">{t.texto}</span> <ArrowRight aria-hidden className="size-6 shrink-0" />
            </Link>
          </li>
        ))}
      </ul>
      <h2 className="mt-10 text-xl font-bold">Sus últimos controles</h2>
      {!datos ? <Espera error={error} reintentar={recargar} /> : (
        <ul className="mt-2">
          {datos.map((c) => (
            <li key={c.id} className="flex gap-4 border-b border-linea py-3">
              <Icono de={TIPOS[c.tipo]} />
              <span className="flex min-w-0 flex-1 flex-wrap justify-between gap-x-4">
                <span className="wrap-anywhere"><strong className="block">{c.nombre}</strong><span className="text-gris">{documento(c.documento)}</span></span>
                <span className="ml-auto text-right"><Marca tono={c.aprobado ? 'bien' : 'mal'}>{c.aprobado ? 'En regla' : 'Con alerta'}</Marca><span className="block text-gris">{momento(c.fecha)}</span></span>
              </span>
            </li>
          ))}
          {!datos.length && <li className="py-6 text-gris">Todavía no hace ningún control.</li>}
        </ul>
      )}
    </>
  );
}
