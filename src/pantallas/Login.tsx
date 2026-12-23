import { useState, type FormEvent } from 'react';
import { Lock, Shield, User, UserCheck } from 'lucide-react';
import Campo from '../Campo';
import { BOTON, Resultado, type Aviso } from '../Pantalla';
import { FUNCIONARIO } from '../datos';
import { useFormulario } from '../useFormulario';
import { mismoDocumento, rutValido, sinVacios } from '../validaciones';

type Props = { clave: string; entrar: () => void; olvide: () => void };

export default function Login({ clave, entrar, olvide }: Props) {
  const f = useFormulario({ rut: '', clave: '' });
  const [aviso, setAviso] = useState<Aviso | null>(null);

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    const completo = f.revisar(sinVacios({
      rut: rutValido(f.datos.rut) ? '' : 'RUT inválido. Ejemplo: 12.345.678-5',
      clave: f.datos.clave ? '' : 'Ingrese su contraseña.',
    }));
    if (!completo) return;
    if (mismoDocumento(f.datos.rut, FUNCIONARIO.rut) && f.datos.clave === clave) entrar();
    else setAviso({ ok: false, texto: 'RUT o contraseña incorrectos.' });
  };

  return (
    <div className="flex-1 flex flex-col justify-between py-4">
      <div className="flex flex-col items-center text-center mt-6">
        <div className="w-20 h-20 bg-gradient-to-b from-[#1a3a5c] to-blue-900 rounded-2xl flex items-center justify-center shadow-md border-2 border-amber-400 mb-4">
          <Shield className="w-10 h-10 text-amber-400" />
        </div>
        <h1 className="text-lg font-bold text-[#1a3a5c]">TransitBorder</h1>
        <p className="text-[11px] text-slate-500 max-w-[260px] mt-1">
          Control fronterizo: vista del funcionario de Aduanas y del oficial de PDI.
        </p>
      </div>

      <form onSubmit={enviar} onChange={() => setAviso(null)} noValidate className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 space-y-4 my-4">
        <p className="text-center pb-2 border-b border-slate-100 text-[10px] text-[#1a3a5c] font-bold tracking-wider uppercase">
          Acceso de funcionario
        </p>
        <Campo etiqueta="RUT" ejemplo="Ej: 12.345.678-5" Icono={User} {...f.campo('rut')} valido={false} />
        <Campo etiqueta="Contraseña" tipo="password" Icono={Lock} {...f.campo('clave')} valido={false} />
        <button type="submit" className={BOTON}><UserCheck className="w-4 h-4" /> Iniciar Sesión</button>
        <Resultado aviso={aviso} />
      </form>

      <div className="text-center">
        <button type="button" onClick={olvide} className="text-xs text-[#1a3a5c] hover:underline font-semibold cursor-pointer">
          ¿Olvidaste tu contraseña?
        </button>
        <p className="mt-6 text-[10px] text-slate-500 max-w-[290px] mx-auto">
          Prototipo académico con datos ficticios. No pertenece a Aduanas de Chile ni a la PDI.
        </p>
      </div>
    </div>
  );
}
