import { useEffect, useState } from 'react';
import { ArrowRight, Download } from 'lucide-react';
import QRCode from 'qrcode';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import Aviso, { Espera } from '../../componentes/Aviso';
import Estado from '../../componentes/Estado';
import FichaTramite from '../../componentes/FichaTramite';
import type { Tramite } from '../../tipos';
import { pedir } from '../../util/api';
import { pdfTramite } from '../../util/pdf';
import { useSesion } from '../../util/sesion';
import { documentosPara, nombreTramite } from '../../util/textos';
import { useDatos } from '../../util/useDatos';

export default function VerTramite() {
  const { folio } = useParams();
  const ir = useNavigate();
  const nacionalidad = useSesion().sesion!.nacionalidad;
  const { datos: t, error, recargar } = useDatos<Tramite>(`/pasajero/tramites/${folio}`);
  const [qr, setQr] = useState('');
  const [fallo, setFallo] = useState('');

  useEffect(() => {
    QRCode.toDataURL(folio ?? '', { margin: 1, width: 360 }).then(setQr);
  }, [folio]);

  if (!t) return <Espera error={error} reintentar={recargar} />;
  if (t.estado === 'BORRADOR') return <Navigate to="/tramites" replace />;

  const corregir = () => pedir<Tramite>(`/pasajero/tramites/${folio}/corregir`, 'POST').then(
    (nuevo) => ir(`/nuevo/${nuevo.tipo.toLowerCase()}/${nuevo.folio}`),
    (e: Error) => setFallo(e.message),
  );

  return (
    <>
      <Link to="/tramites" className="enlace self-start py-2">Mis trámites</Link>
      <h1 className="titulo mt-3">{nombreTramite(t)}</h1>
      <p className="mt-3 text-xl"><Estado valor={t.estado} /> <span className="text-gris">{t.folio}</span></p>
      {t.motivo && (
        <section className="mt-6 border-t-3 border-rojo pt-4">
          <h2 className="text-xl font-bold">Por qué se rechazó</h2>
          <p className="mt-1.5 max-w-2xl text-lg leading-relaxed">{t.motivo}</p>
          <button type="button" className="boton mt-4" onClick={corregir}>Corregir y enviar de nuevo <ArrowRight aria-hidden className="size-5" /></button>
          {fallo && <div className="mt-4"><Aviso>{fallo}</Aviso></div>}
        </section>
      )}
      <div className="mt-8 flex flex-col gap-10 md:flex-row">
        <div className="flex-1"><FichaTramite t={t} /></div>
        {t.estado !== 'RECHAZADO' && (
          <section className="flex flex-col gap-3 md:w-60">
            {qr && <img src={qr} alt={`Código QR del folio ${t.folio}`} className="size-48 border-2 border-tinta md:size-60" />}
            <p className="text-gris">Muestre este código en el paso.</p>
          </section>
        )}
      </div>
      <section className="mt-8">
        <h2 className="text-xl font-bold">Lleve estos documentos</h2>
        <ul className="mt-2 list-disc pl-5 text-lg leading-relaxed">{documentosPara(t, nacionalidad).map((d) => <li key={d}>{d}</li>)}</ul>
      </section>
      <button type="button" className="boton-borde mt-8 self-start" onClick={() => pdfTramite(t, nacionalidad)}>
        <Download aria-hidden className="size-5" /> {t.tipo === 'VEHICULO' ? 'Descargar formulario, dos copias' : 'Descargar comprobante'}
      </button>
    </>
  );
}
