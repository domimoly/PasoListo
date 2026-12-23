import type { Rol } from '../tipos';
import { useSesion } from '../util/sesion';

const ENTRAR: [string, string][] = [
  ['No puedo entrar', 'Revise el documento y la contraseña. Después de 5 intentos fallidos, espere 5 minutos. Si la olvidó, use Olvidé mi contraseña.'],
  ['Mi cuenta está desactivada', 'Pida al administrador del sistema que la active.'],
  ['¿Quién puede crear una cuenta?', 'Cualquier persona mayor de 18 años con RUN o pasaporte. Las cuentas de funcionarios las entrega su institución.'],
  ['¿Cómo veo mi trámite sin entrar?', 'Use Consultar un folio. Necesita el folio y el documento de quien hizo el trámite.'],
];

const POR_ROL: Record<Rol, [string, string][]> = {
  TURISTA: [
    ['¿Qué necesita un menor para salir del país?', 'Su cédula o pasaporte vigente. Si no viaja con sus dos padres, también una autorización notarial.'],
    ['¿Y si no puedo conseguir la autorización notarial?', 'Pídala en el Juzgado de Familia de donde vive el menor.'],
    ['¿Cuántos días puede estar mi vehículo en el otro país?', 'De 1 a 179 días corridos. Escriba los días al declarar el vehículo.'],
    ['¿Qué tengo que declarar al SAG?', 'Todos los animales y los productos de origen animal o vegetal, aunque lleve muy poco.'],
    ['Rechazaron mi trámite', 'Ábralo en Mis trámites, lea el motivo y use Corregir y enviar de nuevo. Sus datos ya estarán escritos.'],
    ['¿Puedo seguir un borrador en otro equipo?', 'Sí. Entre con su cuenta y ábralo en Mis trámites, en Borradores.'],
  ],
  PDI: [
    ['¿Cómo leo un código QR?', 'Abra Trámites y pase el lector. El folio se escribe solo y muestra el trámite.'],
    ['El sistema no registra a un menor', 'Revise la fecha de nacimiento: solo se registran personas menores de 18 años.'],
    ['El folio notarial no es aceptado', 'Escriba solo números, entre 4 y 10.'],
    ['El documento tiene una alerta', 'No autorice el cruce y derive a la persona al supervisor.'],
    ['¿Dónde veo los vehículos en inspección?', 'En Trámites, debajo del buscador. Desde ahí autoriza la salida o rechaza el cruce.'],
  ],
  SAG: [
    ['No puedo resolver una alerta', 'Si dice Escalada, la resuelve el supervisor regional.'],
    ['No encuentro una declaración', 'Las que ya se aprobaron o rechazaron están en Revisadas.'],
    ['¿Puedo cambiar una decisión?', 'No. Si hubo un error, avise al supervisor regional.'],
    ['¿Qué significa el nivel de riesgo?', 'Alto: frutas, carnes, miel, semillas, plantas y aves sin certificado. Medio: el resto de los productos sin certificado.'],
  ],
  ADMIN: [
    ['¿Por qué no puedo autorizar un cruce?', 'Lo decide el funcionario de la PDI y Aduanas. Usted puede registrar un tránsito y enviarlo a inspección.'],
    ['El Excel tiene menos datos de los que espero', 'Baja lo que está en pantalla. Quite los filtros para tener todo.'],
    ['Un dispositivo no responde', 'Use Reiniciar. Si pide ajuste, use Calibrar.'],
    ['Una persona no puede entrar', 'Revise en Usuarios que su cuenta esté activa. La contraseña la cambia ella misma desde la entrada.'],
  ],
};

export default function Ayuda() {
  const { sesion } = useSesion();
  return (
    <>
      <h1 className="titulo">Ayuda</h1>
      <ul className="mt-8 max-w-3xl border-t border-tinta">
        {(sesion ? POR_ROL[sesion.rol] : ENTRAR).map(([pregunta, respuesta]) => (
          <li key={pregunta} className="border-b border-tinta">
            <details>
              <summary className="cursor-pointer py-4.5 text-xl font-bold hover:text-azul">{pregunta}</summary>
              <p className="pb-5 text-lg leading-relaxed">{respuesta}</p>
            </details>
          </li>
        ))}
      </ul>
    </>
  );
}
