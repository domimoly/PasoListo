import {
  Apple, Baby, CalendarDays, Car, ChevronDown, CircleX, FilePen, FileSearch, FileSpreadsheet, Gauge, KeyRound, Router, Scale, ScanLine, Search, ShieldAlert, Stamp, TriangleAlert, Undo2, UserPlus, UserX, type LucideIcon,
} from 'lucide-react';
import type { Rol } from '../tipos';
import { useSesion } from '../util/sesion';
import Titulo from '../componentes/Titulo';

type Pregunta = [LucideIcon, string, string];

const ENTRAR: Pregunta[] = [
  [KeyRound, 'No puedo entrar', 'Revise el documento y la contraseña. Después de 5 intentos fallidos, espere 5 minutos. Si la olvidó, use Olvidé mi contraseña.'],
  [UserX, 'Mi cuenta está desactivada', 'Pida al administrador del sistema que la active.'],
  [UserPlus, '¿Quién puede crear una cuenta?', 'Cualquier persona mayor de 18 años con RUN o pasaporte. Las cuentas de funcionarios las entrega su institución.'],
  [Search, '¿Cómo veo mi trámite sin entrar?', 'Use Consultar un folio. Necesita el folio y el documento de quien hizo el trámite.'],
];

const POR_ROL: Record<Rol, Pregunta[]> = {
  TURISTA: [
    [Baby, '¿Qué necesita un menor para salir del país?', 'Su cédula o pasaporte vigente. Si no viaja con sus dos padres, también una autorización notarial.'],
    [Scale, '¿Y si no puedo conseguir la autorización notarial?', 'Pídala en el Juzgado de Familia de donde vive el menor.'],
    [CalendarDays, '¿Cuántos días puede estar mi vehículo en el otro país?', 'De 1 a 179 días corridos. Escriba los días al declarar el vehículo.'],
    [Apple, '¿Qué tengo que declarar al SAG?', 'Todos los animales y los productos de origen animal o vegetal, aunque lleve muy poco.'],
    [CircleX, 'Rechazaron mi trámite', 'Ábralo en Mis trámites, lea el motivo y use Corregir y enviar de nuevo. Sus datos ya estarán escritos.'],
    [FilePen, '¿Puedo seguir un borrador en otro equipo?', 'Sí. Entre con su cuenta y ábralo en Mis trámites, en Borradores.'],
    [UserX, '¿Cómo elimino mi cuenta?', 'En Mis datos, al final. Si tiene trámites en revisión, espere la respuesta.'],
  ],
  PDI: [
    [ScanLine, '¿Cómo leo un código QR?', 'Abra Trámites y pase el lector. El folio se escribe solo y muestra el trámite.'],
    [Baby, 'El sistema no registra a un menor', 'Revise la fecha de nacimiento: solo se registran personas menores de 18 años.'],
    [Stamp, 'El folio notarial no es aceptado', 'Escriba solo números, entre 4 y 10.'],
    [TriangleAlert, 'El documento tiene una alerta', 'No autorice el cruce y derive a la persona al supervisor.'],
    [Car, '¿Dónde veo los vehículos en inspección?', 'En Trámites, debajo del buscador. Desde ahí autoriza la salida o rechaza el cruce.'],
  ],
  SAG: [
    [ShieldAlert, 'No puedo resolver una alerta', 'Si dice Escalada, la resuelve el supervisor regional.'],
    [FileSearch, 'No encuentro una declaración', 'Las que ya se aprobaron o rechazaron están en Revisadas.'],
    [Undo2, '¿Puedo cambiar una decisión?', 'No. Si hubo un error, avise al supervisor regional.'],
    [Gauge, '¿Qué significa el nivel de riesgo?', 'Alto: frutas, carnes, miel, semillas, plantas y aves sin certificado. Medio: el resto de los productos sin certificado.'],
  ],
  ADMIN: [
    [ShieldAlert, '¿Por qué no puedo autorizar un cruce?', 'Lo decide el funcionario de la PDI y Aduanas. Usted puede registrar un tránsito y enviarlo a inspección.'],
    [FileSpreadsheet, 'El Excel tiene menos datos de los que espero', 'Baja lo que está en pantalla. Quite los filtros para tener todo.'],
    [Router, 'Un dispositivo no responde', 'Use Reiniciar. Si pide ajuste, use Calibrar.'],
    [UserPlus, 'Llegó un funcionario nuevo', 'Cree su cuenta en Usuarios. Él elige su contraseña en Olvidé mi contraseña, con su RUN y el correo que usted escribió.'],
    [UserX, 'Alguien usó el documento de otra persona', 'Compruebe la identidad de quien reclama y elimine esa cuenta en Usuarios. Después la persona puede crear la suya.'],
    [UserX, 'Una persona no puede entrar', 'Revise en Usuarios que su cuenta esté activa. La contraseña la cambia ella misma desde la entrada.'],
  ],
};

export default function Ayuda() {
  const { sesion } = useSesion();
  return (
    <>
      <Titulo>Ayuda</Titulo>
      <ul className="mt-8 max-w-3xl border-t border-tinta">
        {(sesion ? POR_ROL[sesion.rol] : ENTRAR).map(([Icono, pregunta, respuesta]) => (
          <li key={pregunta} className="border-b border-tinta">
            <details className="group">
              <summary className="flex cursor-pointer list-none items-center gap-4 py-4 text-xl leading-snug font-bold hover:text-azul [&::-webkit-details-marker]:hidden">
                <Icono aria-hidden className="size-6.5 shrink-0" strokeWidth={1.75} />
                <span className="min-w-0 flex-1 wrap-anywhere">{pregunta}</span>
                <ChevronDown aria-hidden className="size-6 shrink-0 transition-transform group-open:rotate-180 motion-reduce:transition-none" />
              </summary>
              <p className="pb-5 text-lg leading-relaxed sm:pl-10.5">{respuesta}</p>
            </details>
          </li>
        ))}
      </ul>
    </>
  );
}
