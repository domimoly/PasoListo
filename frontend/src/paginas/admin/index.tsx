import { Navigate, Route, Routes } from 'react-router-dom';
import Marco from '../../componentes/Marco';
import Ayuda from '../Ayuda';
import Dispositivos from './Dispositivos';
import Infraestructura from './Infraestructura';
import { Alertas, Auditoria, Declaraciones, Personas, Usuarios, Vehiculos } from './Listas';
import Reportes from './Reportes';
import Resumen from './Resumen';
import Transitos from './Transitos';

const ENLACES = [
  { a: '/admin', texto: 'Resumen', exacto: true },
  { a: '/admin/transitos', texto: 'Tránsitos' },
  { texto: 'Registros', enlaces: [
    { a: '/admin/personas', texto: 'Personas' },
    { a: '/admin/vehiculos', texto: 'Vehículos' },
    { a: '/admin/declaraciones', texto: 'Declaraciones SAG' },
  ] },
  { a: '/admin/alertas', texto: 'Alertas' },
  { a: '/admin/reportes', texto: 'Reportes' },
  { texto: 'Sistema', enlaces: [
    { a: '/admin/infraestructura', texto: 'Infraestructura' },
    { a: '/admin/dispositivos', texto: 'Dispositivos' },
    { a: '/admin/auditoria', texto: 'Auditoría' },
    { a: '/admin/usuarios', texto: 'Usuarios' },
  ] },
];

export default function Admin() {
  return (
    <Routes>
      <Route element={<Marco enlaces={ENLACES} cuenta={[{ a: '/admin/ayuda', texto: 'Ayuda' }]} panel />}>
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
        <Route path="ayuda" element={<div className="px-6 py-8 lg:px-9"><Ayuda /></div>} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Route>
    </Routes>
  );
}
