import { lazy, Suspense, type ReactNode } from 'react';
import { Link, Navigate, Route, Routes } from 'react-router-dom';
import Marco from './componentes/Marco';
import Consultar from './paginas/acceso/Consultar';
import CrearCuenta from './paginas/acceso/CrearCuenta';
import Entrar from './paginas/acceso/Entrar';
import Recuperar from './paginas/acceso/Recuperar';
import Ayuda from './paginas/Ayuda';
import Mensajes from './paginas/Mensajes';
import Portada from './paginas/acceso/Portada';
import Controles from './paginas/control/Controles';
import Identidad from './paginas/control/Identidad';
import Menor from './paginas/control/Menor';
import Notarial from './paginas/control/Notarial';
import Revisar from './paginas/control/Revisar';
import FormularioMenor from './paginas/pasajero/FormularioMenor';
import FormularioSag from './paginas/pasajero/FormularioSag';
import FormularioVehiculo from './paginas/pasajero/FormularioVehiculo';
import MisTramites from './paginas/pasajero/MisTramites';
import Nuevo from './paginas/pasajero/Nuevo';
import Perfil from './paginas/pasajero/Perfil';
import VerTramite from './paginas/pasajero/VerTramite';
import Alertas from './paginas/sag/Alertas';
import Declaracion from './paginas/sag/Declaracion';
import Declaraciones from './paginas/sag/Declaraciones';
import MarcoSag from './paginas/sag/MarcoSag';
import type { Rol } from './tipos';
import { INICIO, useSesion } from './util/sesion';

const Admin = lazy(() => import('./paginas/admin'));

function Solo({ rol, children }: { rol: Rol; children: ReactNode }) {
  const { sesion } = useSesion();
  if (!sesion) return <Navigate to="/" replace />;
  return sesion.rol === rol ? children : <Navigate to={INICIO[sesion.rol]} replace />;
}

const PASAJERO = [
  { a: '/tramites', texto: 'Mis trámites' },
  { a: '/nuevo', texto: 'Iniciar un trámite' },
  { a: '/mensajes', texto: 'Mensajes' },
  { a: '/ayuda', texto: 'Ayuda' },
];

const CUENTA = [{ a: '/perfil', texto: 'Mis datos' }];

const CONTROL = [
  { a: '/control', texto: 'Inicio', exacto: true },
  { a: '/control/identidad', texto: 'Identidad' },
  { a: '/control/menor', texto: 'Menores' },
  { a: '/control/notarial', texto: 'Permisos' },
  { a: '/control/tramite', texto: 'Trámites' },
  { a: '/control/ayuda', texto: 'Ayuda' },
];

export default function App() {
  const { sesion } = useSesion();
  return (
    <Routes>
      {['/', '/funcionarios'].map((ruta) => (
        <Route key={ruta} path={ruta} element={sesion ? <Navigate to={INICIO[sesion.rol]} replace /> : <Entrar funcionario={ruta !== '/'} />} />
      ))}
      {!sesion && <Route path="/ayuda" element={<Portada><Link to="/" className="enlace mb-3 self-start py-2">Volver</Link><Ayuda /></Portada>} />}
      <Route path="/crear-cuenta" element={<CrearCuenta />} />
      <Route path="/recuperar" element={<Recuperar />} />
      <Route path="/consultar" element={<Consultar />} />

      <Route element={<Solo rol="TURISTA"><Marco enlaces={PASAJERO} cuenta={CUENTA} /></Solo>}>
        <Route path="/tramites" element={<MisTramites />} />
        <Route path="/tramites/:folio" element={<VerTramite />} />
        <Route path="/nuevo" element={<Nuevo />} />
        <Route path="/nuevo/vehiculo/:folio?" element={<FormularioVehiculo />} />
        <Route path="/nuevo/sag/:folio?" element={<FormularioSag />} />
        <Route path="/nuevo/menor/:folio?" element={<FormularioMenor />} />
        <Route path="/mensajes" element={<Mensajes />} />
        <Route path="/perfil" element={<Perfil />} />
        {sesion && <Route path="/ayuda" element={<Ayuda />} />}
      </Route>

      <Route path="/control" element={<Solo rol="PDI"><Marco enlaces={CONTROL} /></Solo>}>
        <Route index element={<Controles />} />
        <Route path="identidad" element={<Identidad />} />
        <Route path="menor" element={<Menor />} />
        <Route path="notarial" element={<Notarial />} />
        <Route path="tramite" element={<Revisar />} />
        <Route path="ayuda" element={<Ayuda />} />
      </Route>

      <Route path="/sag" element={<Solo rol="SAG"><MarcoSag /></Solo>}>
        <Route index element={<Declaraciones />} />
        <Route path="declaraciones/:folio" element={<Declaracion />} />
        <Route path="alertas" element={<Alertas />} />
        <Route path="mensajes" element={<Mensajes />} />
        <Route path="ayuda" element={<Ayuda />} />
      </Route>

      <Route path="/admin/*" element={<Solo rol="ADMIN"><Suspense fallback={null}><Admin /></Suspense></Solo>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
