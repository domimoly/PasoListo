import { useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { Lock } from 'lucide-react';
import Campo from '../Campo';
import { FORMULARIO, Pantalla, Resultado, type Aviso } from '../Pantalla';
import { CODIGO_RECUPERACION } from '../datos';

type Props = { cambiarClave: (clave: string) => void; volver: () => void };

export default function Recuperar({ cambiarClave, volver }: Props) {
  const [codigo, setCodigo] = useState(['', '', '', '']);
  const [nueva, setNueva] = useState('');
  const [repetida, setRepetida] = useState('');
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const casillas = useRef<(HTMLInputElement | null)[]>([]);

  const escribir = (i: number, valor: string) => {
    const digito = valor.replace(/\D/g, '').slice(-1);
    setCodigo((c) => c.map((d, j) => (j === i ? digito : d)));
    if (digito) casillas.current[i + 1]?.focus();
  };

  const borrar = (i: number, e: KeyboardEvent) => {
    if (e.key === 'Backspace' && !codigo[i]) casillas.current[i - 1]?.focus();
  };

  const problema = () => {
    if (codigo.includes('')) return 'Complete los 4 dígitos del código de verificación.';
    if (codigo.join('') !== CODIGO_RECUPERACION) return 'Código incorrecto. Intente nuevamente.';
    if (nueva.length < 6) return 'La nueva contraseña debe tener al menos 6 caracteres.';
    if (nueva !== repetida) return 'Las contraseñas no coinciden.';
    return '';
  };

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    const error = problema();
    if (error) return setAviso({ ok: false, texto: error });
    cambiarClave(nueva);
    setAviso({ ok: true, texto: 'Contraseña actualizada. Ya puede iniciar sesión con ella.' });
  };

  return (
    <Pantalla titulo="Olvidé mi contraseña" bajada="Recuperación de la cuenta" volver={volver} textoVolver="Volver al inicio">
      <p className="bg-blue-50 border border-blue-200 rounded-xl p-3 text-center text-[11px] text-slate-600">
        Ingrese el código de 4 dígitos enviado a <strong className="text-blue-900">funcionario@ejemplo.cl</strong>
      </p>
      {!aviso?.ok && (
        <form onSubmit={enviar} noValidate className={FORMULARIO}>
          <fieldset className="text-center">
            <legend className="text-[10px] font-bold text-slate-500 uppercase w-full mb-2">Código (demo: 1234)</legend>
            <div className="flex justify-center gap-2.5">
              {codigo.map((digito, i) => (
                <input
                  key={i}
                  ref={(el) => { casillas.current[i] = el; }}
                  aria-label={`Dígito ${i + 1}`}
                  inputMode="numeric"
                  className="w-12 h-14 text-center text-xl font-bold bg-slate-50 border border-slate-300 rounded-xl focus:outline-2 focus:outline-[#1a3a5c]"
                  value={digito}
                  onChange={(e) => escribir(i, e.target.value)}
                  onKeyDown={(e) => borrar(i, e)}
                />
              ))}
            </div>
          </fieldset>
          <Campo etiqueta="Nueva contraseña" tipo="password" ejemplo="Mínimo 6 caracteres" Icono={Lock} valor={nueva} alCambiar={setNueva} />
          <Campo etiqueta="Repita la contraseña" tipo="password" Icono={Lock} valor={repetida} alCambiar={setRepetida} />
          <button type="submit" className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-2 rounded-lg text-xs flex items-center justify-center gap-1.5 cursor-pointer">
            <Lock className="w-3.5 h-3.5" /> Confirmar nueva contraseña
          </button>
        </form>
      )}
      <Resultado aviso={aviso} />
    </Pantalla>
  );
}
