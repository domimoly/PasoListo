import { useEffect, useRef, useState, type FormEvent } from 'react';
import Aviso from '../../componentes/Aviso';
import Campo from '../../componentes/Campo';
import type { Rol, Usuario } from '../../tipos';
import { pedir } from '../../util/api';
import { PASOS, ROLES } from '../../util/textos';
import { useFormulario } from '../../util/useFormulario';
import { nombreValido, rutValido } from '../../util/validaciones';

const CARGOS: Record<string, { rol: Rol; supervisor: boolean }> = {
  [ROLES.PDI]: { rol: 'PDI', supervisor: false },
  [ROLES.SAG]: { rol: 'SAG', supervisor: false },
  'Supervisor regional del SAG': { rol: 'SAG', supervisor: true },
  [ROLES.ADMIN]: { rol: 'ADMIN', supervisor: false },
};

export default function NuevoFuncionario({ cerrar, alCrear }: { cerrar: () => void; alCrear: (nuevo: Usuario) => void }) {
  const ventana = useRef<HTMLDialogElement>(null);
  const [creado, setCreado] = useState<Usuario | null>(null);
  const f = useFormulario({ documento: '', nombre: '', correo: '', rol: '', paso: '' });
  const d = f.datos;
  const cargo = CARGOS[d.rol];
  const pidePaso = cargo?.rol === 'PDI';

  useEffect(() => ventana.current?.showModal(), []);

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    f.enviar({
      nombre: nombreValido(d.nombre) ? '' : 'Escriba el nombre completo, sin números.',
      documento: rutValido(d.documento) ? '' : 'El RUN no es válido. Ejemplo: 12.345.678-5',
      correo: /^\S+@\S+\.\S+$/.test(d.correo) ? '' : 'El correo no es válido. Ejemplo: nombre@correo.cl',
      rol: cargo ? '' : 'Elija el cargo.',
      paso: !pidePaso || d.paso ? '' : 'Elija el paso fronterizo.',
    }, async () => {
      const nuevo = await pedir<Usuario>('/admin/usuarios', 'POST', { ...d, ...cargo, paso: pidePaso ? d.paso : null });
      alCrear(nuevo);
      setCreado(nuevo);
    });
  };

  return (
    <dialog ref={ventana} onClose={cerrar} aria-labelledby="titulo-funcionario" className="m-auto w-[min(38rem,calc(100vw-2rem))] border-2 border-tinta bg-papel text-tinta backdrop:bg-black/60">
      {creado ? (
        <div className="flex flex-col gap-5 p-6">
          <h2 id="titulo-funcionario" className="text-3xl font-extrabold">Cuenta creada</h2>
          <p role="status" className="text-lg leading-relaxed">
            Para entrar por primera vez, {creado.nombre} debe elegir su contraseña en <strong>Olvidé mi contraseña</strong>, con su RUN y el correo {creado.correo}.
          </p>
          <button type="button" className="boton justify-center" onClick={() => ventana.current?.close()}>Listo</button>
        </div>
      ) : (
        <form onSubmit={enviar} noValidate className="flex flex-col gap-5 p-6">
          <h2 id="titulo-funcionario" className="text-3xl font-extrabold">Crear cuenta de funcionario</h2>
          <Campo etiqueta="Nombre completo" maxLength={100} {...f.campo('nombre')} />
          <div className="grid gap-5 sm:grid-cols-2">
            <Campo etiqueta="RUN" placeholder="12.345.678-5" maxLength={12} {...f.campo('documento')} />
            <Campo etiqueta="Correo" type="email" maxLength={100} {...f.campo('correo')} />
            <Campo etiqueta="Cargo" opciones={Object.keys(CARGOS)} {...f.campo('rol')} />
            {pidePaso && <Campo etiqueta="Paso fronterizo" opciones={PASOS} {...f.campo('paso')} />}
          </div>
          {f.aviso && <Aviso>{f.aviso}</Aviso>}
          <div className="flex gap-3">
            <button type="submit" className="boton flex-1" disabled={f.enviando}>Crear</button>
            <button type="button" className="boton-borde" onClick={() => ventana.current?.close()}>Cancelar</button>
          </div>
        </form>
      )}
    </dialog>
  );
}
