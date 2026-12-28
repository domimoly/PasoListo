export type Rol = 'TURISTA' | 'PDI' | 'SAG' | 'ADMIN';
type EstadoTramite = 'BORRADOR' | 'PENDIENTE' | 'APROBADO' | 'RECHAZADO';
export type EstadoTransito = 'EN_TRANSITO' | 'INSPECCION' | 'APROBADO' | 'RECHAZADO';

export type Sesion = { token: string; nombre: string; documento: string; nacionalidad: string; rol: Rol; supervisor: boolean };

export type PideCodigo = Sesion & { pideCodigo: boolean; codigoDemo: string | null };

export type Usuario = {
  id: number;
  documento: string;
  nombre: string;
  correo: string;
  nacionalidad: string;
  nacimiento: string | null;
  paso: string | null;
  accesoAnterior: string | null;
  rol: Rol;
  activo: boolean;
  creado: string;
};

export type Tramite = {
  folio: string;
  tipo: 'VEHICULO' | 'SAG' | 'MENOR';
  estado: EstadoTramite;
  pasajero: string;
  documento: string;
  paso: string | null;
  cruce: string | null;
  fecha: string | null;
  patente: string | null;
  paisPatente: string | null;
  tipoVehiculo: string | null;
  marca: string | null;
  modelo: string | null;
  anio: number | null;
  dias: number | null;
  categoria: string | null;
  producto: string | null;
  cantidad: string | null;
  certificado: boolean | null;
  paisOrigen: string | null;
  descripcion: string | null;
  numeroCertificado: string | null;
  menor: string | null;
  documentoMenor: string | null;
  nacimientoMenor: string | null;
  compania: string | null;
  folioNotarial: string | null;
  notaria: string | null;
  motivo: string | null;
  revisadoPor: string | null;
  revisado: string | null;
  creado: string;
};

export type Control = {
  id: number;
  tipo: 'IDENTIDAD' | 'MENOR' | 'NOTARIAL';
  folio: string;
  documento: string;
  nombre: string;
  movimiento: string | null;
  paso: string | null;
  acompanante: string | null;
  aprobado: boolean;
  detalle: string;
  funcionario: string;
  fecha: string;
};

export type Turno = { controles: number; conAlerta: number; enInspeccion: number };

export type Alerta = {
  id: number;
  nivel: 'ALTA' | 'MEDIA';
  estado: 'ABIERTA' | 'ESCALADA' | 'RESUELTA';
  titulo: string;
  detalle: string;
  folio: string;
  pasajero: string;
  paso: string;
  resolucion: string | null;
  resueltaPor: string | null;
  creada: string;
  resuelta: string | null;
};

export type Transito = {
  id: number;
  manifiesto: string;
  patente: string;
  conductor: string;
  transportista: string;
  paso: string;
  carga: string;
  toneladas: number | null;
  minutos: number | null;
  tipo: string;
  personas: number;
  sentido: 'INGRESO' | 'SALIDA';
  fecha: string;
  estado: EstadoTransito;
};

type Evento = { id: number; hora: string; titulo: string; detalle: string; grave: boolean };
export type DetalleTransito = { transito: Transito; eventos: Evento[] };
export type Hallado = {
  tramite: Tramite | null;
  revisiones: { nombre: string; bien: boolean; detalle: string }[];
  transito: DetalleTransito | null;
};
export type Novedades = { abiertas: number; sinResolver: number; ultima: number };

export type Esperas = { paso: string; fecha: string; horas: { hora: number; minutos: number }[] };

export type Precision = { paso: string; cruces: number; error: number; errorPromedio: number };

export type TurnoSag = { porRevisar: number; ultima: string | null; enviada: string | null };

export type Correo = { id: number; para: string; asunto: string; texto: string; enlace: string | null; fecha: string };
export type Pagina<T> = { filas: T[]; total: number; pagina: number; paginas: number };
export type Punto = { etiqueta: string; total: number };
export type Registro = { id: number; fecha: string; nombre: string; rol: Rol | null; accion: string; detalle: string; ip: string; atencion: boolean };

export type Resumen = {
  transitosHoy: number;
  transitosAyer: number;
  enInspeccion: number;
  alertas: number;
  vehiculosPendientes: number;
  declaracionesPendientes: number;
  dispositivosEnLinea: number;
  dispositivos: number;
  horas: Punto[];
  estados: Record<EstadoTransito, number>;
  actividad: Registro[];
};

export type Tramo = { etiqueta: string; ingresos: number; salidas: number; personas: number };

export type Reporte = {
  tipo: 'TODO' | 'INGRESOS' | 'SALIDAS' | 'MENORES' | 'SAG';
  desde: string;
  hasta: string;
  porHora: boolean;
  total: number;
  ingresos: number;
  salidas: number;
  personas: number;
  variacion: number | null;
  mayor: string | null;
  aprobados: number;
  minutos: number;
  toneladas: number;
  serie: Tramo[];
  pasos: { nombre: string; total: number; ingresos: number; salidas: number; minutos: number; aprobados: number }[];
  estados: Record<EstadoTransito, number>;
};

export type Dispositivo = {
  id: number;
  nombre: string;
  paso: string;
  estado: 'EN_LINEA' | 'AJUSTE' | 'SIN_RESPUESTA';
  latencia: number | null;
  senal: string;
};

export type Infraestructura = {
  cpu: number;
  memoria: number;
  memoriaUsada: number;
  memoriaTotal: number;
  disco: number;
  base: string | null;
  servicios: {
    id: string;
    nombre: string;
    estado: { memoria: number; memoriaMaxima: number; hilos: number; minutos: number; latencia: number; conexiones: number; maximoConexiones: number } | null;
  }[];
};
