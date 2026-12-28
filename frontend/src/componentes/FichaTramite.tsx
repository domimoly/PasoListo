import type { Tramite } from '../tipos';
import { dia, documento, momento, nombreTramite } from '../util/textos';
import { Datos } from './Aviso';
import Estado from './Estado';
import Icono, { dibujoTramite } from './Icono';
import Titulo from './Titulo';

const QUIEN = { VEHICULO: 'Conductor', SAG: 'Pasajero', MENOR: 'Adulto responsable' };

export function datosTramite(t: Tramite): [string, string][] {
  const filas: [string, string | null | undefined][] = [[QUIEN[t.tipo], t.pasajero], ['Documento', documento(t.documento)]];
  if (t.tipo === 'VEHICULO') {
    filas.push(['Patente', `${t.patente}, ${t.paisPatente}`], ['Vehículo', `${t.tipoVehiculo} ${t.marca} ${t.modelo}, ${t.anio}`], ['Estadía', `${t.dias} días`]);
  } else if (t.tipo === 'MENOR') {
    filas.push(
      ['Menor', t.menor], ['Documento del menor', documento(t.documentoMenor ?? '')], ['Nacimiento', dia(t.nacimientoMenor)], ['Viaja con', t.compania],
      ['Autorización', t.folioNotarial ? `Folio ${t.folioNotarial}, ${t.notaria}` : 'No lo necesita'],
    );
  } else {
    filas.push(
      ['Declara', t.producto], ['Cantidad', t.cantidad], ['Descripción', t.descripcion], ['Origen', t.paisOrigen],
      ['Certificado sanitario', t.certificado ? `N.º ${t.numeroCertificado}` : 'No tiene'],
    );
  }
  filas.push(['Cruce', t.cruce], ['Paso', t.paso], ['Fecha', dia(t.fecha)]);
  return filas.filter((f): f is [string, string] => Boolean(f[1]));
}

export function Encabezado({ t }: { t: Tramite }) {
  return (
    <div className="mt-3 flex items-start gap-4">
      <Icono de={dibujoTramite(t)} />
      <div>
        <Titulo>{nombreTramite(t)}</Titulo>
        <p className="mt-3 text-xl"><Estado valor={t.estado} /> <span className="text-gris">{t.folio}</span></p>
      </div>
    </div>
  );
}

export default function FichaTramite({ t }: { t: Tramite }) {
  const fechas: [string, string][] = [['Enviado', momento(t.creado)]];
  if (t.revisado) fechas.push(['Revisado', `${momento(t.revisado)}, por ${t.revisadoPor}`]);
  return <Datos filas={[...datosTramite(t), ...fechas]} />;
}
