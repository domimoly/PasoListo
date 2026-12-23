import type { FormEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import Aviso from '../../componentes/Aviso';
import Campo from '../../componentes/Campo';
import type { Sesion } from '../../tipos';
import { pedir } from '../../util/api';
import { useSesion } from '../../util/sesion';
import { PAISES } from '../../util/textos';
import { useFormulario } from '../../util/useFormulario';
import { documentoValido, edad, nombreValido } from '../../util/validaciones';
import Portada from './Portada';

export default function CrearCuenta() {
  const { entrar } = useSesion();
  const ir = useNavigate();
  const f = useFormulario({ documento: '', nombre: '', correo: '', nacionalidad: '', nacimiento: '', clave: '', repetida: '' });

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    const d = f.datos;
    f.enviar({
      nombre: nombreValido(d.nombre) ? '' : 'Escriba su nombre completo, sin números.',
      documento: documentoValido(d.documento) ? '' : 'El documento no es válido. Ejemplo: 12.345.678-5',
      nacionalidad: d.nacionalidad ? '' : 'Elija su nacionalidad.',
      nacimiento: !d.nacimiento ? 'Elija su fecha de nacimiento.' : edad(d.nacimiento) < 18 ? 'Debe ser mayor de 18 años para crear una cuenta.' : '',
      correo: /^\S+@\S+\.\S+$/.test(d.correo) ? '' : 'El correo no es válido. Ejemplo: nombre@correo.cl',
      clave: d.clave.length >= 8 ? '' : 'La contraseña debe tener al menos 8 caracteres.',
      repetida: d.clave === d.repetida ? '' : 'Las contraseñas no son iguales.',
    }, async () => {
      entrar(await pedir<Sesion>('/acceso/registro', 'POST', d));
      ir('/tramites');
    });
  };

  return (
    <Portada>
      <Link to="/" className="enlace self-start py-2">Volver</Link>
      <h1 className="titulo mt-3">Crear una cuenta</h1>
      <form onSubmit={enviar} noValidate className="mt-7 flex flex-col gap-5">
        <Campo etiqueta="Nombre completo" autoComplete="name" {...f.campo('nombre')} />
        <Campo etiqueta="RUN o pasaporte" placeholder="12.345.678-5" {...f.campo('documento')} />
        <div className="grid gap-5 sm:grid-cols-2">
          <Campo etiqueta="Nacionalidad" opciones={PAISES} {...f.campo('nacionalidad')} />
          <Campo etiqueta="Fecha de nacimiento" type="date" {...f.campo('nacimiento')} />
        </div>
        <Campo etiqueta="Correo" type="email" autoComplete="email" {...f.campo('correo')} />
        <div className="grid gap-5 sm:grid-cols-2">
          <Campo etiqueta="Contraseña" type="password" autoComplete="new-password" ayuda="Mínimo 8 caracteres" {...f.campo('clave')} />
          <Campo etiqueta="Repita la contraseña" type="password" autoComplete="new-password" {...f.campo('repetida')} />
        </div>
        {f.aviso && <Aviso>{f.aviso}</Aviso>}
        <button type="submit" className="boton min-h-14" disabled={f.enviando}>Crear cuenta <ArrowRight aria-hidden className="size-5" /></button>
      </form>
    </Portada>
  );
}
