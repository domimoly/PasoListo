import { useRef, useState } from 'react';
import { UserPlus } from 'lucide-react';
import Aviso from '../../componentes/Aviso';
import Estado, { Marca, nombreEstado } from '../../componentes/Estado';
import Listado, { type Columna } from '../../componentes/Listado';
import Ventana from '../../componentes/Ventana';
import type { Alerta, Control, Registro, Tramite, Usuario } from '../../tipos';
import { pedir } from '../../util/api';
import { useSesion } from '../../util/sesion';
import { dia, documento, momento, nombreTramite, ROLES } from '../../util/textos';
import NuevoFuncionario from './NuevoFuncionario';

const contar = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;
const TIPO = { IDENTIDAD: 'Identidad', MENOR: 'Menor de edad', NOTARIAL: 'Permiso notarial' };

const PERSONAS: Columna<Control>[] = [
  { titulo: 'Control', texto: (c) => c.folio },
  { titulo: 'Nombre', texto: (c) => c.nombre },
  { titulo: 'Documento', texto: (c) => documento(c.documento) },
  { titulo: 'Tipo', texto: (c) => TIPO[c.tipo] },
  { titulo: 'Paso', texto: (c) => c.paso ?? '' },
  { titulo: 'Funcionario', texto: (c) => c.funcionario },
  { titulo: 'Fecha', texto: (c) => momento(c.fecha) },
  { titulo: 'Resultado', texto: (c) => (c.aprobado ? 'En regla' : 'Con alerta'), ver: (c) => <Marca tono={c.aprobado ? 'bien' : 'mal'}>{c.aprobado ? 'En regla' : 'Con alerta'}</Marca> },
];

export function Personas() {
  return (
    <Listado
      titulo="Personas" ruta="/admin/personas" columnas={PERSONAS} id={(c) => c.id} buscar="Nombre, documento o control"
      resumen={(f) => `${contar(f.length, 'control', 'controles')}, ${contar(f.filter((c) => c.tipo === 'MENOR').length, 'menor registrado', 'menores registrados')} y ${f.filter((c) => !c.aprobado).length} con alerta`}
      filtros={[{ etiqueta: 'Tipo', opciones: Object.values(TIPO), valor: (c) => TIPO[c.tipo] }]}
    />
  );
}

const estadoTramite: Columna<Tramite> = { titulo: 'Estado', texto: (t) => nombreEstado(t.estado), ver: (t) => <Estado valor={t.estado} /> };
const FILTRO_TRAMITE = [{ etiqueta: 'Estado', opciones: ['En revisión', 'Aprobado', 'Rechazado'], valor: (t: Tramite) => nombreEstado(t.estado) }];
const resumenTramites = (f: Tramite[]) => `${contar(f.length, 'trámite', 'trámites')}, ${f.filter((t) => t.estado === 'PENDIENTE').length} por revisar`;

const VEHICULOS: Columna<Tramite>[] = [
  { titulo: 'Patente', texto: (t) => t.patente ?? '' },
  { titulo: 'Folio', texto: (t) => t.folio },
  { titulo: 'Vehículo', texto: (t) => `${t.marca} ${t.modelo}, ${t.anio}` },
  { titulo: 'Pasajero', texto: (t) => t.pasajero },
  { titulo: 'Paso', texto: (t) => t.paso ?? '' },
  { titulo: 'Cruce', texto: (t) => dia(t.fecha) },
  estadoTramite,
];

const DECLARACIONES: Columna<Tramite>[] = [
  { titulo: 'Folio', texto: (t) => t.folio },
  { titulo: 'Declara', texto: nombreTramite },
  { titulo: 'Origen', texto: (t) => t.paisOrigen ?? '' },
  { titulo: 'Certificado', texto: (t) => t.numeroCertificado ?? 'No tiene' },
  { titulo: 'Pasajero', texto: (t) => t.pasajero },
  { titulo: 'Cruce', texto: (t) => dia(t.fecha) },
  estadoTramite,
];

export function Vehiculos() {
  return <Listado titulo="Vehículos" ruta="/admin/vehiculos" columnas={VEHICULOS} id={(t) => t.folio} buscar="Patente, folio o pasajero" resumen={resumenTramites} filtros={FILTRO_TRAMITE} />;
}

export function Declaraciones() {
  return <Listado titulo="Declaraciones SAG" ruta="/admin/declaraciones" columnas={DECLARACIONES} id={(t) => t.folio} buscar="Folio, producto o pasajero" resumen={resumenTramites} filtros={FILTRO_TRAMITE} />;
}

const ALERTAS: Columna<Alerta>[] = [
  { titulo: 'Alerta', texto: (a) => a.titulo },
  { titulo: 'Riesgo', texto: (a) => (a.nivel === 'ALTA' ? 'Alto' : 'Medio'), ver: (a) => <Marca tono={a.nivel === 'ALTA' ? 'mal' : 'atencion'}>{a.nivel === 'ALTA' ? 'Alto' : 'Medio'}</Marca> },
  { titulo: 'Folio', texto: (a) => a.folio },
  { titulo: 'Pasajero', texto: (a) => a.pasajero },
  { titulo: 'Creada', texto: (a) => momento(a.creada) },
  { titulo: 'Resolución', texto: (a) => a.resolucion ?? 'Pendiente' },
  { titulo: 'Estado', texto: (a) => nombreEstado(a.estado), ver: (a) => <Estado valor={a.estado} /> },
];

export function Alertas() {
  return (
    <Listado
      titulo="Alertas" ruta="/admin/alertas" columnas={ALERTAS} id={(a) => a.id} buscar="Producto, folio o pasajero"
      resumen={(f) => `${contar(f.filter((a) => a.estado !== 'RESUELTA').length, 'alerta sin resolver', 'alertas sin resolver')}. Las resuelve el inspector del SAG.`}
      filtros={[{ etiqueta: 'Estado', opciones: ['Abierta', 'Escalada', 'Resuelta'], valor: (a) => nombreEstado(a.estado) }]}
    />
  );
}

const rolDe = (r: Registro) => (r.rol ? ROLES[r.rol] : 'Sin cuenta');
const nivelDe = (r: Registro) => (r.atencion ? 'Atención' : 'Normal');

const AUDITORIA: Columna<Registro>[] = [
  { titulo: 'Fecha', texto: (r) => momento(r.fecha) },
  { titulo: 'Quién', texto: (r) => r.nombre },
  { titulo: 'Rol', texto: rolDe },
  { titulo: 'Qué hizo', texto: (r) => r.accion },
  { titulo: 'Detalle', texto: (r) => r.detalle },
  { titulo: 'Dirección IP', texto: (r) => r.ip },
  { titulo: 'Nivel', texto: nivelDe, ver: (r) => <Marca tono={r.atencion ? 'mal' : 'bien'}>{nivelDe(r)}</Marca> },
];

export function Auditoria() {
  return (
    <Listado
      titulo="Auditoría" ruta="/admin/auditoria" columnas={AUDITORIA} id={(r) => r.id} buscar="Persona, acción, folio o IP"
      resumen={(f) => `${contar(f.length, 'acción', 'acciones')}, ${contar(f.filter((r) => r.atencion).length, 'pide', 'piden')} atención`}
      filtros={[{ etiqueta: 'Rol', opciones: Object.values(ROLES), valor: rolDe }, { etiqueta: 'Nivel', opciones: ['Normal', 'Atención'], valor: nivelDe }]}
    />
  );
}

const USUARIOS: Columna<Usuario>[] = [
  { titulo: 'Nombre', texto: (u) => u.nombre },
  { titulo: 'Documento', texto: (u) => documento(u.documento) },
  { titulo: 'Rol', texto: (u) => ROLES[u.rol] },
  { titulo: 'Correo', texto: (u) => u.correo },
  { titulo: 'Cuenta', texto: (u) => (u.activo ? 'Activa' : 'Desactivada'), ver: (u) => <Marca tono={u.activo ? 'bien' : 'nada'}>{u.activo ? 'Activa' : 'Desactivada'}</Marca> },
];

function Activar({ u, cambiar, quitar }: { u: Usuario; cambiar: (u: Usuario) => void; quitar: () => void }) {
  const { sesion } = useSesion();
  const [error, setError] = useState('');
  const enviar = () => pedir<Usuario>(`/admin/usuarios/${u.id}/activo`, 'POST', { activo: !u.activo }).then(cambiar, (e: Error) => setError(e.message));
  if (u.documento === sesion?.documento) return <span className="text-gris">Su cuenta</span>;
  return (
    <span className="flex flex-wrap gap-x-4 gap-y-1 ficha:justify-end">
      <button type="button" className="enlace" onClick={enviar}>{u.activo ? 'Desactivar' : 'Activar'}</button>
      {u.rol === 'TURISTA' && <Eliminar u={u} quitar={quitar} />}
      {error && <span className="basis-full text-mal">{error}</span>}
    </span>
  );
}

function Eliminar({ u, quitar }: { u: Usuario; quitar: () => void }) {
  const caja = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState('');
  const confirmar = () => pedir(`/admin/usuarios/${u.id}/eliminar`, 'POST').then(quitar, (e: Error) => setError(e.message));
  return (
    <>
      <button type="button" className="enlace" aria-label={`Eliminar la cuenta de ${u.nombre}`} onClick={() => caja.current?.showModal()}>Eliminar</button>
      <Ventana caja={caja} titulo="¿Eliminar esta cuenta?" alCerrar={() => setError('')}>
        <p className="mt-3 leading-relaxed">Es la cuenta de {u.nombre}, documento {documento(u.documento)}. Se borran sus datos y no se puede deshacer.</p>
        {error && <div className="mt-4"><Aviso>{error}</Aviso></div>}
        <div className="mt-5 grid gap-2 sm:grid-cols-2">
          <button type="button" className="boton-borde" onClick={() => caja.current?.close()}>Cancelar</button>
          <button type="button" className="boton justify-center" onClick={confirmar}>Sí, eliminar</button>
        </div>
      </Ventana>
    </>
  );
}

function Crear({ agregar }: { agregar: (u: Usuario) => void }) {
  const [abierto, setAbierto] = useState(false);
  return (
    <>
      <button type="button" className="boton" onClick={() => setAbierto(true)}><UserPlus aria-hidden className="size-5" /> Crear cuenta</button>
      {abierto && <NuevoFuncionario cerrar={() => setAbierto(false)} alCrear={agregar} />}
    </>
  );
}

export function Usuarios() {
  return (
    <Listado
      titulo="Usuarios" ruta="/admin/usuarios" columnas={USUARIOS} id={(u) => u.id} buscar="Nombre, documento o correo"
      resumen={(f) => `${contar(f.length, 'cuenta', 'cuentas')}, ${f.filter((u) => u.rol === 'TURISTA').length} de pasajeros`}
      filtros={[{ etiqueta: 'Rol', opciones: Object.values(ROLES), valor: (u) => ROLES[u.rol] }]}
      accion={(u, cambiar, quitar) => <Activar u={u} cambiar={cambiar} quitar={quitar} />}
      crear={(agregar) => <Crear agregar={agregar} />}
    />
  );
}
