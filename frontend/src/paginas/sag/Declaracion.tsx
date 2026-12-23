import { Download } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Aviso, { Espera } from '../../componentes/Aviso';
import Decidir from '../../componentes/Decidir';
import Estado from '../../componentes/Estado';
import FichaTramite from '../../componentes/FichaTramite';
import type { Tramite } from '../../tipos';
import { pdfTramite } from '../../util/pdf';
import { nombreTramite } from '../../util/textos';
import { useDatos } from '../../util/useDatos';

export default function Declaracion() {
  const { folio } = useParams();
  const ir = useNavigate();
  const { datos, error, recargar } = useDatos<Tramite[]>('/sag/declaraciones');
  if (!datos) return <Espera error={error} reintentar={recargar} />;
  const t = datos.find((d) => d.folio === folio);
  if (!t) return <Aviso>No encontramos la declaración {folio}.</Aviso>;
  return (
    <div className="max-w-2xl">
      <Link to="/sag" className="enlace inline-block py-2">Declaraciones</Link>
      <h1 className="titulo mt-3">{nombreTramite(t)}</h1>
      <p className="mt-3 text-xl"><Estado valor={t.estado} /> <span className="text-gris">{t.folio}</span></p>
      {!t.certificado && t.estado === 'PENDIENTE' && <div className="mt-5"><Aviso>No tiene certificado sanitario.</Aviso></div>}
      <div className="mt-6"><FichaTramite t={t} /></div>
      <button type="button" className="boton-borde mt-6" onClick={() => pdfTramite(t, t.documento.includes('-') ? 'Chile' : 'Otro')}><Download aria-hidden className="size-5" /> Descargar en PDF</button>
      <div className="mt-8">
        {t.estado === 'PENDIENTE'
          ? <Decidir ruta={`/sag/declaraciones/${t.folio}`} aprobar="Aprobar el tránsito" rechazar="Rechazar el ingreso" alTerminar={() => ir('/sag')} />
          : <p className="text-lg">{t.motivo ?? 'Aprobada sin observaciones.'} Revisó {t.revisadoPor}.</p>}
      </div>
    </div>
  );
}
