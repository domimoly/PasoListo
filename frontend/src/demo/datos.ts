import type { DetalleTransito, Transito } from '../tipos';
import { PASOS } from '../util/textos';
import { sembrar } from './azar';
import { aTexto, base, enDias, folio, hace, nuevoId, soloFecha, type Cuenta } from './base';
import { agregarControl, identidad, menor, notarial } from './cruces';
import { CLAVE } from './cuentas';
import { decidir, escalarAlerta, guardar, type Solicitud } from './tramites';

const NOMBRES = ['Jorge', 'Luis', 'Andrés', 'Mateo', 'Roberto', 'Javier', 'Marcela', 'Paula', 'Hernán', 'Diego', 'Carolina', 'Víctor'];
const APELLIDOS = ['Castro', 'Ortega', 'Morales', 'Fernández', 'Silva', 'Santos', 'Vera', 'Molina', 'Paredes', 'Cáceres', 'Lagos', 'Ibáñez'];
const TRANSPORTES = ['Ruta de los Andes', 'Transportes Aconcagua', 'Carga Austral', 'Logística del Norte', 'Cordillera Express'];
const BUSES = ['Buses Cordillera', 'Andino Bus', 'Ruta Sur'];
const CARGAS = ['Repuestos', 'Carbonato', 'Vinos', 'Salmón', 'Químicos', 'Electrónica', 'Madera', 'Fruta', 'Papel', 'Maquinaria'];
const LETRAS = 'BCDFGHJKLPRSTVWXYZ';
const DEMORAS = [31, 17, 12];

const azar = sembrar(4821);
const persona = () => `${azar.elegir(NOMBRES)} ${azar.elegir(APELLIDOS)}`;
const sumar = (d: Date, minutos: number) => new Date(d.getTime() + minutos * 60_000);

function cuenta(documento: string, nombre: string, correo: string, rol: Cuenta['rol'], otros: Partial<Cuenta> = {}) {
  const nueva: Cuenta = {
    id: nuevoId(), documento, nombre, correo, rol, nacionalidad: 'Chile', nacimiento: '1990-05-14', clave: CLAVE, supervisor: false, activo: true,
    paso: null, accesoAnterior: `${soloFecha(enDias(-1))}T18:20:00`, creado: aTexto(enDias(-30)), ...otros,
  };
  base.cuentas.push(nueva);
  return nueva;
}

function historialSag(mateo: Cuenta) {
  for (let dias = 30; dias > 0; dias--) {
    if (azar.entero(10) >= 7) continue;
    const creado = sumar(new Date(enDias(-dias).setHours(9, 0)), azar.entero(600));
    const certificado = azar.entero(3) > 0;
    base.tramites.push({
      folio: folio('SAG'), tipo: 'SAG', estado: certificado ? 'APROBADO' : 'RECHAZADO', pasajero: mateo.nombre, documento: mateo.documento,
      paso: azar.elegir(PASOS), cruce: 'Ingreso al país', fecha: soloFecha(enDias(1, creado)),
      categoria: 'Producto', producto: azar.elegir(['Frutas', 'Lácteos', 'Miel', 'Semillas o plantas', 'Madera']), cantidad: `${1 + azar.entero(4)} kg`,
      descripcion: 'Para consumo personal', certificado, numeroCertificado: certificado ? `CZE-${10_000 + azar.entero(90_000)}` : null, paisOrigen: 'Argentina',
      patente: null, paisPatente: null, tipoVehiculo: null, marca: null, modelo: null, anio: null, dias: null,
      menor: null, documentoMenor: null, nacimientoMenor: null, compania: null, folioNotarial: null, notaria: null,
      motivo: certificado ? null : 'No tenía certificado sanitario.', revisadoPor: 'Turno anterior', revisado: aTexto(sumar(creado, 1200)), creado: aTexto(creado),
    });
  }
}

function historialMenores() {
  for (let dias = 30; dias > 0; dias--) {
    for (let i = azar.entero(4); i > 0; i--) {
      const aprobado = azar.entero(10) > 0;
      agregarControl({
        tipo: 'MENOR', documento: `P${1_000_000 + azar.entero(9_000_000)}`, nombre: persona(), acompanante: persona(), aprobado,
        detalle: aprobado ? 'Documentos y permiso en regla.' : 'El permiso notarial no figura en el registro de notarías.',
        movimiento: azar.entero(2) ? 'Salida del país' : 'Ingreso al país', paso: azar.elegir(PASOS), funcionario: 'Turno anterior',
        fecha: aTexto(sumar(new Date(enDias(-dias).setHours(9, 0)), azar.entero(600))),
      });
    }
  }
}

const vehiculo = (dias: number | null, datos: Partial<Solicitud>): Solicitud => ({
  tipo: 'VEHICULO', paso: PASOS[0], cruce: 'Salida del país', fecha: dias === null ? null : soloFecha(enDias(dias)), paisPatente: 'Chile', ...datos,
});

const declaracion = (dias: number, datos: Partial<Solicitud>): Solicitud => ({
  tipo: 'SAG', paso: PASOS[0], fecha: soloFecha(enDias(dias)), categoria: 'Producto', certificado: false, paisOrigen: 'Argentina', ...datos,
});

function deHoy(camila: Cuenta, mateo: Cuenta, pdi: Cuenta, sag: Cuenta) {
  const auto = hace(190, () => guardar(camila, vehiculo(3, { patente: 'KJWP32', tipoVehiculo: 'Auto', marca: 'Toyota', modelo: 'RAV4', anio: 2022, dias: 12 })));
  hace(181, () => guardar(mateo, declaracion(2, { producto: 'Madera', cantidad: '1 mueble', descripcion: 'Velador de madera sin barniz' })));
  hace(172, () => guardar(mateo, declaracion(2, { categoria: 'Animal', producto: 'Gato', cantidad: '2', certificado: true, numeroCertificado: 'CZE-31870' })));
  const fruta = hace(164, () => guardar(camila, declaracion(1, { producto: 'Frutas', cantidad: '3 kg', descripcion: 'Duraznos frescos de una feria' })));
  hace(150, () => decidir(pdi, auto.folio, { aprobar: true }));
  hace(131, () => decidir(sag, fruta.folio, {
    aprobar: false, motivo: 'No tiene certificado fitosanitario. Puede dejar la fruta en el paso o pedir el certificado y declarar de nuevo.',
  }));
  hace(118, () => guardar(camila, {
    tipo: 'MENOR', paso: PASOS[0], cruce: 'Salida del país', fecha: soloFecha(enDias(3)), menor: 'Sofía Soto Rojas', documentoMenor: '23.456.789-6',
    nacimientoMenor: `${new Date().getFullYear() - 9}-03-08`, compania: 'Uno de sus padres', folioNotarial: '48213', notaria: 'Notaría de Los Andes',
  }));
  hace(96, () => identidad(pdi, { documento: camila.documento }));
  hace(88, () => identidad(pdi, { documento: mateo.documento }));
  hace(75, () => identidad(pdi, { documento: '99.999.999-9' }));
  hace(61, () => menor(pdi, {
    nombre: 'Martín Lagos Vera', documento: '24.567.890-8', adulto: camila.nombre, documentoAdulto: camila.documento,
    movimiento: 'Salida del país', compania: 'Otro adulto', folioNotarial: '48213',
  }));
  hace(47, () => notarial(pdi, { folio: '48213', menor: 'Sofía Soto Rojas', notaria: 'Notaría de Los Andes' }));
  hace(34, () => escalarAlerta(sag, base.alertas.find((a) => a.titulo.startsWith('Madera'))!.id));
  hace(26, () => guardar(mateo, vehiculo(2, { patente: 'AF123GT', paisPatente: 'Argentina', tipoVehiculo: 'Camioneta', marca: 'Ford', modelo: 'Ranger', anio: 2020, dias: 20 })));
  hace(17, () => guardar(camila, declaracion(3, { categoria: 'Animal', producto: 'Perro', cantidad: '1', certificado: true, numeroCertificado: 'CZE-52264', paisOrigen: 'Chile' })));
  hace(12, () => guardar(camila, vehiculo(null, { borrador: true, patente: 'LKRT55', tipoVehiculo: 'Moto', marca: 'Honda', modelo: 'XR 250', anio: 2023, dias: 5 })));
  hace(6, () => guardar(mateo, declaracion(2, { producto: 'Miel', cantidad: '2 frascos', descripcion: 'Miel artesanal en frascos de vidrio' })));
}

// Más fila después de almuerzo y los fines de semana
function demorar(normal: number, llegada: Date) {
  const fila = 0.6 + 1.2 * Math.exp(-((llegada.getHours() - 15) ** 2) / 18);
  const finde = [0, 6].includes(llegada.getDay()) ? 1.4 : 1;
  return Math.max(6, Math.round(normal * fila * finde + azar.normal() * 6));
}

function transito(llegada: Date, ahora: Date, observado: boolean): DetalleTransito {
  const lugar = azar.decimal();
  const paso = lugar < 0.55 ? 0 : lugar < 0.82 ? 1 : 2;
  const clase = azar.entero(100);
  const tipo = clase < 55 ? 'Camión' : clase < 92 ? 'Auto' : 'Bus';
  const camion = tipo === 'Camión';
  const toneladas = camion ? (80 + azar.entero(220)) / 10 : null;
  const personas = camion ? 1 + azar.entero(2) : tipo === 'Auto' ? 1 + azar.entero(5) : 18 + azar.entero(26);
  const demora = demorar(DEMORAS[paso], llegada);
  const patente = Array.from({ length: 4 }, () => azar.elegir([...LETRAS])).join('') + (10 + azar.entero(90));
  const t: Transito = {
    id: nuevoId(), manifiesto: '', patente, conductor: persona(), transportista: camion ? azar.elegir(TRANSPORTES) : tipo === 'Auto' ? 'Particular' : azar.elegir(BUSES),
    paso: PASOS[paso], carga: camion ? azar.elegir(CARGAS) : 'Equipaje', toneladas, minutos: null, tipo, personas,
    sentido: azar.entero(100) < 53 ? 'INGRESO' : 'SALIDA', fecha: aTexto(llegada), estado: observado ? 'INSPECCION' : 'EN_TRANSITO',
  };

  const eventos: DetalleTransito['eventos'] = [];
  const agregar = (minuto: number, titulo: string, detalle: string, grave = false) => {
    const hora = sumar(llegada, minuto);
    if (hora <= ahora) eventos.unshift({ id: nuevoId(), hora: aTexto(hora), titulo, detalle, grave });
  };
  const peso = (n: number) => `${n.toFixed(1).replace('.', ',')} t`;
  agregar(0, 'Ingreso a la fila', `${t.paso}, caseta ${1 + azar.entero(8)}.`);
  agregar(2, 'Documento del conductor', 'RUN vigente, sin alertas.');
  agregar(3, 'Patente leída', `La cámara reconoció ${patente}.`);
  if (toneladas === null) agregar(4, 'Revisión de equipaje', observado ? 'Hay equipaje sin declarar.' : `${personas} ${personas === 1 ? 'persona' : 'personas'}, sin observaciones.`, observado);
  else agregar(4, 'Pesaje', observado ? `La báscula midió ${peso(toneladas + 2.5)}. El manifiesto dice ${peso(toneladas)}.` : `La báscula midió ${peso(toneladas)}, igual que el manifiesto.`, observado);

  if (sumar(llegada, demora) <= ahora) {
    const rechazado = observado && azar.entero(100) < 62;
    t.estado = rechazado ? 'RECHAZADO' : 'APROBADO';
    t.minutos = demora;
    const motivo = camion ? 'El peso no coincide con el manifiesto.' : 'Llevaba equipaje sin declarar.';
    agregar(demora, rechazado ? 'Cruce rechazado' : 'Salida autorizada', rechazado ? motivo : 'Documentos en regla.', rechazado);
  }
  return { transito: t, eventos };
}

function transitos() {
  const ahora = new Date();
  for (let dias = 30; dias >= 0; dias--) {
    const dia = new Date(enDias(-dias).setHours(0, 0, 0, 0));
    const cantidad = 58 + azar.entero(22) + ([0, 6].includes(dia.getDay()) ? 26 : 0);
    for (let i = 0; i < cantidad; i++) {
      const llegada = sumar(dia, Math.floor(Math.min(Math.max(azar.normal() * 0.2 + 0.55, 0), 0.999) * 1440));
      const observado = azar.entero(100) < 9;
      if (llegada < ahora) base.transitos.push(transito(llegada, ahora, observado));
    }
  }
  for (let i = 0; i < 6; i++) base.transitos.push(transito(sumar(ahora, -4 - i * 4), ahora, i === 1));
  base.transitos.sort((a, b) => a.transito.fecha.localeCompare(b.transito.fecha));
  base.transitos.forEach(({ transito: t }, i) => { t.manifiesto = `PL-${t.fecha.slice(0, 4)}-${String(i + 1).padStart(5, '0')}`; });
  base.transitos.reverse();
}

function dispositivos() {
  for (const paso of PASOS) {
    for (const nombre of ['Báscula 1', 'Báscula 2', 'Cámara de patentes', 'Lector QR']) {
      const caido = paso === PASOS[2] && nombre === 'Báscula 2';
      const ajuste = paso === PASOS[1] && nombre === 'Cámara de patentes';
      base.dispositivos.push({
        id: nuevoId(), nombre, paso, estado: caido ? 'SIN_RESPUESTA' : ajuste ? 'AJUSTE' : 'EN_LINEA',
        latencia: caido ? null : 20 + azar.entero(40), senal: aTexto(sumar(new Date(), caido ? -12 : 0)),
      });
    }
  }
}

export function preparar() {
  const camila = cuenta('44444444-4', 'Camila Soto Rojas', 'camila@ejemplo.cl', 'TURISTA');
  const mateo = cuenta('AAB123456', 'Mateo Funes', 'mateo@ejemplo.com', 'TURISTA', { nacionalidad: 'Argentina' });
  const pdi = cuenta('11111111-1', 'Andrea Lagos Vera', 'funcionario@ejemplo.cl', 'PDI', { paso: PASOS[0] });
  const sag = cuenta('22222222-2', 'Pablo Molina Díaz', 'inspector@ejemplo.cl', 'SAG');
  cuenta('33333333-3', 'Laura Ibáñez Pino', 'admin@ejemplo.cl', 'ADMIN');
  cuenta('55555555-5', 'Elena Rojas Fuentes', 'supervisora@ejemplo.cl', 'SAG', { supervisor: true });
  historialSag(mateo);
  historialMenores();
  transitos();
  dispositivos();
  deHoy(camila, mateo, pdi, sag);
}
