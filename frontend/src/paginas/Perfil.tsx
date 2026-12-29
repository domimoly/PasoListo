import { useEffect, useState, type FormEvent } from 'react';
import { KeyRound, Save } from 'lucide-react';
import Aviso, { Datos, Espera } from '../componentes/Aviso';
import Campo from '../componentes/Campo';
import Titulo from '../componentes/Titulo';
import type { Sesion, Usuario } from '../tipos';
import { pedir } from '../util/api';
import { useSesion } from '../util/sesion';
import { dia, documento, momento, PAISES, ROLES } from '../util/textos';
import { useDatos } from '../util/useDatos';
import { useFormulario } from '../util/useFormulario';
import { nombreValido } from '../util/validaciones';
import MisDerechos from './MisDerechos';

const SIN_CLAVE = { actual: '', clave: '', repetida: '' };

function CambiarClave() {
  const { entrar } = useSesion();
  const [listo, setListo] = useState(false);
  const f = useFormulario(SIN_CLAVE);

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    setListo(false);
    f.enviar({
      actual: f.datos.actual ? '' : 'Escriba su contraseña actual.',
      clave: f.datos.clave.length >= 8 ? '' : 'La contraseña debe tener al menos 8 caracteres.',
      repetida: f.datos.clave === f.datos.repetida ? '' : 'Las contraseñas no son iguales.',
    }, async () => {
      entrar(await pedir<Sesion>('/cuenta/clave', 'PUT', f.datos));
      f.setDatos(SIN_CLAVE);
      setListo(true);
    });
  };

  return (
    <form onSubmit={enviar} noValidate className="mt-12 flex max-w-xl flex-col gap-6">
      <h2 className="text-2xl font-extrabold">Cambiar la contraseña</h2>
      <Campo etiqueta="Contraseña actual" type="password" autoComplete="current-password" {...f.campo('actual')} />
      <div className="grid gap-6 sm:grid-cols-2">
        <Campo etiqueta="Contraseña nueva" type="password" autoComplete="new-password" ayuda="Mínimo 8 caracteres" {...f.campo('clave')} />
        <Campo etiqueta="Repita la contraseña" type="password" autoComplete="new-password" {...f.campo('repetida')} />
      </div>
      {f.aviso && <Aviso>{f.aviso}</Aviso>}
      {listo && <Aviso tono="ok">Su contraseña quedó cambiada.</Aviso>}
      <button type="submit" className="boton-borde min-h-14" disabled={f.enviando}><KeyRound aria-hidden className="size-5" /> Cambiar contraseña</button>
    </form>
  );
}

export default function Perfil() {
  const { sesion, entrar } = useSesion();
  const { datos, error, recargar } = useDatos<Usuario>('/cuenta');
  const [guardado, setGuardado] = useState(false);
  const f = useFormulario({ nombre: '', correo: '', nacionalidad: '', clave: '' });
  const { setDatos } = f;

  useEffect(() => {
    if (datos) setDatos({ nombre: datos.nombre, correo: datos.correo, nacionalidad: datos.nacionalidad, clave: '' });
  }, [datos, setDatos]);

  if (!datos) return <Espera error={error} reintentar={recargar} />;

  const cuenta: [string, string][] = [
    ['Documento', documento(datos.documento)],
    ['Tipo de cuenta', sesion?.supervisor ? 'Supervisor SAG regional' : ROLES[datos.rol]],
    ['Último acceso', datos.accesoAnterior ? momento(datos.accesoAnterior) : 'Primera vez'],
    ['Cuenta creada', dia(datos.creado)],
  ];
  if (datos.paso) cuenta.splice(2, 0, ['Paso asignado', datos.paso]);

  if (datos.rol !== 'TURISTA') {
    return (
      <>
        <Titulo>Mis datos</Titulo>
        <div className="mt-6 max-w-xl"><Datos filas={[['Nombre', datos.nombre], ...cuenta, ['Correo', datos.correo], ['Nacionalidad', datos.nacionalidad]]} /></div>
        <p className="mt-4 text-gris">Su institución administra estos datos.</p>
        <CambiarClave />
      </>
    );
  }

  const otroCorreo = f.datos.correo.trim().toLowerCase() !== datos.correo.toLowerCase();

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    setGuardado(false);
    f.enviar({
      nombre: nombreValido(f.datos.nombre) ? '' : 'Escriba su nombre completo, sin números.',
      correo: /^\S+@\S+\.\S+$/.test(f.datos.correo) ? '' : 'El correo no es válido. Ejemplo: nombre@correo.cl',
      nacionalidad: f.datos.nacionalidad ? '' : 'Elija su nacionalidad.',
      clave: otroCorreo && !f.datos.clave ? 'Escriba su contraseña actual.' : '',
    }, async () => {
      const u = await pedir<Usuario>('/cuenta', 'PUT', f.datos);
      if (sesion) entrar({ ...sesion, nombre: u.nombre, nacionalidad: u.nacionalidad });
      setGuardado(true);
      recargar();
    });
  };

  return (
    <>
      <Titulo>Mis datos</Titulo>
      <div className="mt-6 max-w-xl"><Datos filas={cuenta} /></div>
      <form onSubmit={enviar} noValidate className="mt-8 flex max-w-xl flex-col gap-6">
        <Campo etiqueta="Nombre completo" {...f.campo('nombre')} />
        <Campo etiqueta="Correo" type="email" {...f.campo('correo')} />
        {otroCorreo && <Campo etiqueta="Confirme con su contraseña" type="password" autoComplete="current-password" ayuda="La pedimos para cambiar el correo" {...f.campo('clave')} />}
        <Campo etiqueta="Nacionalidad" opciones={PAISES} {...f.campo('nacionalidad')} />
        {f.aviso && <Aviso>{f.aviso}</Aviso>}
        {guardado && <Aviso tono="ok">Sus datos quedaron guardados.</Aviso>}
        <button type="submit" className="boton min-h-14" disabled={f.enviando}>Guardar <Save aria-hidden className="size-5" /></button>
      </form>
      <CambiarClave />
      <MisDerechos />
    </>
  );
}
