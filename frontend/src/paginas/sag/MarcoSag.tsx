import { CircleHelp, FileText, Mail, TriangleAlert } from 'lucide-react';
import Marco from '../../componentes/Marco';
import { useAlertas } from './useAlertas';

export default function MarcoSag() {
  const { datos } = useAlertas();
  const nuevas = (datos ?? []).filter((a) => a.estado === 'ABIERTA').length;
  return (
    <>
      <p role="status" className="sr-only">{nuevas > 0 && (nuevas === 1 ? 'Hay una alerta nueva.' : `Hay ${nuevas} alertas nuevas.`)}</p>
      <Marco
        perfil="/sag/perfil"
        enlaces={[
          { a: '/sag', texto: 'Declaraciones', icono: FileText, exacto: true },
          { a: '/sag/alertas', texto: 'Alertas', icono: TriangleAlert, punto: nuevas > 0 },
          { a: '/sag/mensajes', texto: 'Mensajes', icono: Mail },
          { a: '/sag/ayuda', texto: 'Ayuda', icono: CircleHelp },
        ]}
      />
    </>
  );
}
