import { useState, type FormEvent } from 'react';
import Aviso, { Datos } from '../../componentes/Aviso';
import Campo from '../../componentes/Campo';
import Decidir from '../../componentes/Decidir';
import Estado, { Marca } from '../../componentes/Estado';
import FichaTramite from '../../componentes/FichaTramite';
import Titulo from '../../componentes/Titulo';
import type { DetalleTransito, EstadoTransito, Hallado, Transito } from '../../tipos';
import { pedir } from '../../util/api';
import { momento, nombreTramite, numero } from '../../util/textos';
import { useDatos } from '../../util/useDatos';
import { useFormulario } from '../../util/useFormulario';

function RevisarTransito({ detalle, alCambiar }: { detalle: DetalleTransito; alCambiar: (d: DetalleTransito) => void }) {
  const [fallo, setFallo] = useState('');
  const { transito: t, eventos } = detalle;
  const grave = eventos.find((e) => e.grave);
  const cambiar = (estado: EstadoTransito) => pedir<DetalleTransito>(`/control/transitos/${t.id}`, 'POST', { estado }).then(alCambiar, (e: Error) => setFallo(e.message));

  return (
    <section className="mt-10 border-t-3 border-tinta pt-4">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="text-3xl font-extrabold">{t.patente}</h2>
        <span className="text-lg"><Estado valor={t.estado} /></span>
      </div>
      <p className="text-gris">{t.manifiesto}</p>
      {grave && <div className="mt-4"><Aviso>{grave.titulo}: {grave.detalle}</Aviso></div>}
      <div className="mt-3">
        <Datos filas={[
          ['Vehículo', t.tipo], ['Conductor', t.conductor], ['Transportista', t.transportista], ['Personas', numero(t.personas)],
          ['Carga', t.toneladas ? `${t.carga}, ${numero(t.toneladas, 1)} t` : t.carga], ['Paso', t.paso], ['Llegó', momento(t.fecha)],
        ]} />
      </div>
      {fallo && <div className="mt-4"><Aviso>{fallo}</Aviso></div>}
      {(t.estado === 'INSPECCION' || t.estado === 'EN_TRANSITO') && (
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button type="button" className="boton min-h-14 sm:flex-1" onClick={() => cambiar('APROBADO')}>Autorizar el cruce</button>
          <button type="button" className="boton-borde min-h-14" onClick={() => cambiar('RECHAZADO')}>Rechazar</button>
        </div>
      )}
    </section>
  );
}

export default function Revisar() {
  const [hallado, setHallado] = useState<Hallado | null>(null);
  const { datos: enInspeccion, recargar } = useDatos<Transito[]>('/control/transitos', 20);
  const f = useFormulario({ codigo: '' });

  const abrir = (codigo: string) => {
    setHallado(null);
    f.enviar({ codigo: codigo ? '' : 'Escriba el folio o la patente.' },
      async () => setHallado(await pedir<Hallado>(`/control/tramites/${encodeURIComponent(codigo)}`)));
  };

  const buscar = (e: FormEvent) => {
    e.preventDefault();
    abrir(f.datos.codigo.trim());
  };

  const t = hallado?.tramite;
  return (
    <div className="max-w-2xl">
      <Titulo>Revisar un trámite</Titulo>
      <form onSubmit={buscar} noValidate className="mt-7 flex flex-col gap-4">
        <Campo etiqueta="Folio o patente" placeholder="VH-482910 o KJWP32" ayuda="También puede leer el código QR con el lector." autoComplete="off" autoFocus {...f.campo('codigo')} />
        {f.aviso && <Aviso>{f.aviso}</Aviso>}
        <button type="submit" className="boton min-h-14" disabled={f.enviando}>Buscar</button>
      </form>

      {t && (
        <section className="mt-10 border-t-3 border-tinta pt-4">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="text-3xl font-extrabold">{t.patente ?? nombreTramite(t)}</h2>
            <span className="text-lg"><Estado valor={t.estado} /></span>
          </div>
          <p className="text-gris">{t.folio}</p>
          <div className="mt-3">
            <Datos filas={hallado.revisiones.map((r) => [r.nombre, <Marca key={r.nombre} tono={r.bien ? 'bien' : 'mal'}>{r.detalle}</Marca>])} />
            <FichaTramite t={t} />
          </div>
          <div className="mt-6">
            {t.estado === 'PENDIENTE'
              ? <Decidir<Hallado> ruta={`/control/tramites/${t.folio}`} aprobar="Autorizar el cruce" rechazar="Rechazar" alTerminar={setHallado} />
              : <p className="text-lg">{t.motivo ?? `Lo autorizó ${t.revisadoPor}.`}</p>}
          </div>
        </section>
      )}

      {hallado?.transito && <RevisarTransito key={hallado.transito.transito.id} detalle={hallado.transito} alCambiar={(d) => { setHallado({ ...hallado, transito: d }); recargar(); }} />}

      {!hallado && enInspeccion && enInspeccion.length > 0 && (
        <section className="mt-10">
          <h2 className="text-xl font-bold">En inspección ahora</h2>
          <ul className="mt-2">
            {enInspeccion.map((v) => (
              <li key={v.id} className="flex flex-wrap items-center justify-between gap-4 border-b border-linea py-3">
                <span><strong className="block">{v.patente}</strong><span className="text-gris">{v.tipo}, {v.paso}</span></span>
                <button type="button" className="enlace py-2" onClick={() => abrir(v.manifiesto)}>Revisar</button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
