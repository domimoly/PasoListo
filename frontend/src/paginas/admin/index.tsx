import { Car, ChartColumn, CircleHelp, FolderOpen, LayoutDashboard, PawPrint, Router, ScrollText, Server, Settings, TriangleAlert, Truck, UserCog, Users } from 'lucide-react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Marco from '../../componentes/Marco';
import Ayuda from '../Ayuda';
import Perfil from '../Perfil';
import Dispositivos from './Dispositivos';
import Infraestructura from './Infraestructura';
import { Alertas, Auditoria, Declaraciones, Personas, Usuarios, Vehiculos } from './Listas';
import Reportes from './Reportes';
import Resumen from './Resumen';
import Transitos from './Transitos';

const ENLACES = [
  { a: '/admin', texto: 'Resumen', icono: LayoutDashboard, exacto: true },
  { a: '/admin/transitos', texto: 'Tránsitos', icono: Truck },
  { texto: 'Registros', icono: FolderOpen, enlaces: [
    { a: '/admin/personas', texto: 'Personas', icono: Users },
    { a: '/admin/vehiculos', texto: 'Vehículos', icono: Car },
    { a: '/admin/declaraciones', texto: 'Declaraciones SAG', icono: PawPrint },
  ] },
  { a: '/admin/alertas', texto: 'Alertas', icono: TriangleAlert },
  { a: '/admin/reportes', texto: 'Reportes', icono: ChartColumn },
  { texto: 'Sistema', icono: Settings, enlaces: [
    { a: '/admin/infraestructura', texto: 'Infraestructura', icono: Server },
    { a: '/admin/dispositivos', texto: 'Dispositivos', icono: Router },
    { a: '/admin/auditoria', texto: 'Auditoría', icono: ScrollText },
    { a: '/admin/usuarios', texto: 'Usuarios', icono: UserCog },
  ] },
];

export default function Admin() {
  return (
    <Routes>
      <Route element={<Marco enlaces={ENLACES} perfil="/admin/perfil" cuenta={[{ a: '/admin/ayuda', texto: 'Ayuda', icono: CircleHelp }]} panel />}>
        <Route index element={<Resumen />} />
        <Route path="transitos" element={<Transitos />} />
        <Route path="personas" element={<Personas />} />
        <Route path="vehiculos" element={<Vehiculos />} />
        <Route path="declaraciones" element={<Declaraciones />} />
        <Route path="alertas" element={<Alertas />} />
        <Route path="reportes" element={<Reportes />} />
        <Route path="infraestructura" element={<Infraestructura />} />
        <Route path="dispositivos" element={<Dispositivos />} />
        <Route path="auditoria" element={<Auditoria />} />
        <Route path="usuarios" element={<Usuarios />} />
        <Route path="perfil" element={<div className="px-6 py-8 lg:px-9"><Perfil /></div>} />
        <Route path="ayuda" element={<div className="px-6 py-8 lg:px-9"><Ayuda /></div>} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Route>
    </Routes>
  );
}
