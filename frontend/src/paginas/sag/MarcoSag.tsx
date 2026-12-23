import { Link } from 'react-router-dom';
import Marco from '../../componentes/Marco';
import { useAlertas } from './useAlertas';

export default function MarcoSag() {
  const { datos } = useAlertas();
  const altas = (datos ?? []).filter((a) => a.estado === 'ABIERTA' && a.nivel === 'ALTA');
  const abiertas = (datos ?? []).filter((a) => a.estado !== 'RESUELTA').length;
  return (
    <>
      {altas.length > 0 && (
        <div role="alert" className="bg-rojo text-[1.1875rem] font-bold text-sobre">
          <div className="flex flex-wrap items-center justify-between gap-x-6 px-6 py-2.5 lg:px-9">
            <strong>{altas.length === 1 ? altas[0].titulo : `${altas.length} productos de riesgo alto`}</strong>
            <Link to="/sag/alertas" className="py-1 underline underline-offset-2">Revisar ahora</Link>
          </div>
        </div>
      )}
      <Marco enlaces={[{ a: '/sag', texto: 'Declaraciones', exacto: true }, { a: '/sag/alertas', texto: abiertas ? `Alertas (${abiertas})` : 'Alertas' }, { a: '/sag/mensajes', texto: 'Mensajes' }, { a: '/sag/ayuda', texto: 'Ayuda' }]} />
    </>
  );
}
