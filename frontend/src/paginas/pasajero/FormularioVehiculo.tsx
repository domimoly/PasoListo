import { Car } from 'lucide-react';
import Campo, { Opciones } from '../../componentes/Campo';
import MejorHora from '../../componentes/MejorHora';
import { CRUCES, documentosPara, PAISES, PASOS, VEHICULOS } from '../../util/textos';
import { errorCruce, patenteValida } from '../../util/validaciones';
import Formulario from './Formulario';
import { useTramite } from './useTramite';

const VACIO = {
  patente: '', paisPatente: 'Chile', tipoVehiculo: '', marca: '', modelo: '', anio: '', dias: '',
  cruce: 'Salida del país', paso: '', fecha: '',
};

export default function FormularioVehiculo() {
  const f = useTramite('VEHICULO', VACIO, (d) => ({ anio: Number(d.anio) || null, dias: Number(d.dias) || null }));
  const d = f.datos;

  const revisar = () => ({
    patente: patenteValida(d.paisPatente, d.patente) ? '' : `La patente no tiene el formato de ${d.paisPatente || 'ese país'}.`,
    tipoVehiculo: d.tipoVehiculo ? '' : 'Elija el tipo de vehículo.',
    marca: d.marca.trim() ? '' : 'Escriba la marca.',
    modelo: d.modelo.trim() ? '' : 'Escriba el modelo.',
    anio: /^(19[5-9]\d|20\d\d)$/.test(d.anio) ? '' : 'Escriba el año con 4 números. Ejemplo: 2022',
    dias: Number(d.dias) >= 1 && Number(d.dias) < 180 ? '' : 'La estadía debe ser de 1 a 179 días.',
    paso: d.paso ? '' : 'Elija el paso fronterizo.',
    fecha: errorCruce(d.fecha),
  });

  return (
    <Formulario
      icono={Car}
      titulo="Declarar un vehículo"
      documentos={documentosPara({ tipo: 'VEHICULO', categoria: null, cruce: d.cruce, compania: null }, f.sesion.nacionalidad)}
      aviso={f.aviso || f.fallo}
      enviando={f.enviando}
      enviar={() => f.guardar(false, revisar())}
      guardar={() => f.guardar(true)}
    >
      <div className="grid gap-6 sm:grid-cols-2">
        <Campo etiqueta="País de la patente" opciones={PAISES} {...f.campo('paisPatente')} />
        <Campo etiqueta="Patente" maxLength={10} placeholder={d.paisPatente === 'Argentina' ? 'AF123GT' : 'KJWP32'} {...f.campo('patente')} />
        <Campo etiqueta="Tipo de vehículo" opciones={VEHICULOS} {...f.campo('tipoVehiculo')} />
        <Campo etiqueta="Año" inputMode="numeric" maxLength={4} {...f.campo('anio')} />
        <Campo etiqueta="Marca" maxLength={40} {...f.campo('marca')} />
        <Campo etiqueta="Modelo" maxLength={40} {...f.campo('modelo')} />
      </div>
      <Opciones etiqueta="Tipo de cruce" opciones={CRUCES} {...f.campo('cruce')} />
      <div className="grid gap-6 sm:grid-cols-2">
        <Campo etiqueta="Paso fronterizo" opciones={PASOS} {...f.campo('paso')} />
        <Campo etiqueta="Fecha del cruce" type="date" {...f.campo('fecha')} />
        <Campo etiqueta="Días de estadía" inputMode="numeric" maxLength={3} ayuda="Máximo 179 días" {...f.campo('dias')} />
      </div>
      {d.paso && !errorCruce(d.fecha) && <MejorHora key={d.paso + d.fecha} paso={d.paso} fecha={d.fecha} />}
    </Formulario>
  );
}
