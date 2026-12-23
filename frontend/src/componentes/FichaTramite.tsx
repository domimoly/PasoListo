import type { Tramite } from '../tipos';
import { dia, documento } from '../util/textos';
import { Datos } from './Aviso';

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

export default function FichaTramite({ t }: { t: Tramite }) {
  return <Datos filas={datosTramite(t)} />;
}
