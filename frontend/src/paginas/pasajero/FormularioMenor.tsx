import { Baby } from 'lucide-react';
import Aviso from '../../componentes/Aviso';
import Campo, { Opciones } from '../../componentes/Campo';
import { COMPANIAS, CRUCES, documentosPara, PASOS } from '../../util/textos';
import { documentoValido, errorCruce, errorNacimiento, folioValido, mismoDocumento, nombreValido, notariaValida, pidePermiso } from '../../util/validaciones';
import Formulario from './Formulario';
import { useTramite } from './useTramite';

const VACIO = {
  menor: '', documentoMenor: '', nacimientoMenor: '', cruce: 'Salida del país', compania: '', folioNotarial: '', notaria: '', paso: '', fecha: '',
};

export default function FormularioMenor() {
  const f = useTramite('MENOR', VACIO, (d) => ({ nacimientoMenor: d.nacimientoMenor || null }));
  const d = f.datos;
  const permiso = pidePermiso(d.cruce, d.compania);

  const revisar = () => ({
    menor: nombreValido(d.menor) ? '' : 'Escriba el nombre completo, sin números.',
    documentoMenor: !documentoValido(d.documentoMenor) ? 'Use un RUN como 12.345.678-5 o un pasaporte.'
      : mismoDocumento(d.documentoMenor, f.sesion.documento) ? 'Es el mismo documento de su cuenta.' : '',
    nacimientoMenor: errorNacimiento(d.nacimientoMenor),
    compania: d.compania ? '' : 'Elija con quién viaja.',
    folioNotarial: !permiso || folioValido(d.folioNotarial) ? '' : 'El folio debe tener entre 4 y 10 números.',
    notaria: !permiso || notariaValida(d.notaria) ? '' : 'Escriba el nombre de la notaría.',
    paso: d.paso ? '' : 'Elija el paso fronterizo.',
    fecha: errorCruce(d.fecha),
  });

  return (
    <Formulario
      icono={Baby}
      titulo="Viaje de un menor"
      documentos={documentosPara({ tipo: 'MENOR', categoria: null, cruce: d.cruce, compania: d.compania }, f.sesion.nacionalidad)}
      aviso={f.aviso || f.fallo}
      enviando={f.enviando}
      enviar={() => f.guardar(false, revisar())}
      guardar={() => f.guardar(true)}
    >
      <Campo etiqueta="Nombre completo del menor" maxLength={100} {...f.campo('menor')} />
      <div className="grid gap-6 sm:grid-cols-2">
        <Campo etiqueta="Documento del menor" placeholder="23.456.789-6" maxLength={20} {...f.campo('documentoMenor')} />
        <Campo etiqueta="Fecha de nacimiento" type="date" {...f.campo('nacimientoMenor')} />
      </div>
      <Opciones etiqueta="Tipo de cruce" opciones={CRUCES} {...f.campo('cruce')} />
      <Campo etiqueta="¿Con quién viaja?" opciones={COMPANIAS} {...f.campo('compania')} />
      {permiso && (
        <>
          <Aviso tono="azul">Necesita una autorización notarial. Si no la puede conseguir, pídala en el Juzgado de Familia de donde vive el menor.</Aviso>
          <div className="grid gap-6 sm:grid-cols-2">
            <Campo etiqueta="Folio de la autorización" inputMode="numeric" maxLength={10} placeholder="48213" {...f.campo('folioNotarial')} />
            <Campo etiqueta="Notaría" maxLength={80} placeholder="Notaría de Los Andes" {...f.campo('notaria')} />
          </div>
        </>
      )}
      <div className="grid gap-6 sm:grid-cols-2">
        <Campo etiqueta="Paso fronterizo" opciones={PASOS} {...f.campo('paso')} />
        <Campo etiqueta="Fecha del cruce" type="date" {...f.campo('fecha')} />
      </div>
    </Formulario>
  );
}
