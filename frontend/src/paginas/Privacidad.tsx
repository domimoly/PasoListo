import Titulo from '../componentes/Titulo';

const PARTES: [string, string][] = [
  ['Qué guardamos', 'Su nombre, documento, correo, nacionalidad y fecha de nacimiento, y lo que declara en cada trámite: el vehículo, los productos o los datos del menor que viaja.'],
  ['Para qué', 'Solo para preparar y revisar el cruce en la frontera. No se comparte con nadie más ni se usa para publicidad.'],
  ['Quién lo ve', 'La PDI ve los viajes de menores y los vehículos. El SAG ve las declaraciones de animales y productos. El administrador ve las listas y la auditoría.'],
  ['Datos de menores', 'Los declara un adulto con cuenta. Use solo los de un menor que viaja con usted o que está a su cargo.'],
  ['Cómo se protegen', 'Los nombres, los correos, los documentos de menores y los mensajes se guardan cifrados. Cada ingreso y cada decisión queda en un registro de auditoría.'],
  ['Qué puede hacer usted', 'En Mis datos puede corregirlos, descargarlos o eliminar su cuenta.'],
  ['Qué pasa si elimina su cuenta', 'Se borran su cuenta, sus borradores y sus mensajes. Los trámites ya revisados quedan sin su nombre ni sus datos, solo para los reportes. Se conservan el registro de auditoría y los controles que la PDI hizo en el paso.'],
];

export default function Privacidad() {
  return (
    <>
      <Titulo>Privacidad</Titulo>
      <p className="mt-5 max-w-3xl border-l-4 border-rojo pl-4 text-lg font-semibold">PasoListo es un proyecto académico. No escriba datos reales.</p>
      <dl className="mt-8 max-w-3xl border-t border-tinta">
        {PARTES.map(([titulo, texto]) => (
          <div key={titulo} className="border-b border-tinta py-4">
            <dt className="text-xl font-bold">{titulo}</dt>
            <dd className="mt-1 text-lg leading-relaxed">{texto}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}
