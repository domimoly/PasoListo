import { useState } from 'react';
import { Shield } from 'lucide-react';
import { CLAVE_INICIAL, FUNCIONARIO } from './datos';
import Identidad from './pantallas/Identidad';
import Login from './pantallas/Login';
import Menor from './pantallas/Menor';
import Notarial from './pantallas/Notarial';
import Panel from './pantallas/Panel';
import Recuperar from './pantallas/Recuperar';

export type Vista = 'login' | 'recuperar' | 'panel' | 'identidad' | 'menor' | 'notarial';

export default function App() {
  const [vista, setVista] = useState<Vista>('login');
  const [clave, setClave] = useState(CLAVE_INICIAL);
  const conSesion = vista !== 'login' && vista !== 'recuperar';
  const alPanel = () => setVista('panel');

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center sm:p-4 text-slate-800">
      <div className="w-full max-w-[390px] min-h-screen sm:min-h-0 sm:h-[844px] bg-[#f4f6f9] sm:rounded-[36px] shadow-2xl overflow-hidden flex flex-col sm:border-4 border-slate-950">
        <div className="bg-[#1a3a5c] text-white/80 text-[10px] px-6 pt-3 pb-1.5 flex justify-between font-mono shrink-0">
          <span>TransitBorder v3.0</span>
          <span className="px-1 bg-emerald-700 text-[8px] rounded text-white font-bold leading-4">PROTOTIPO</span>
        </div>

        {conSesion && (
          <header className="bg-[#1a3a5c] text-white px-4 py-3 shadow-md flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-amber-400" />
              <div>
                <h1 className="font-bold text-xs tracking-wide uppercase">TransitBorder</h1>
                <span className="text-[9px] text-slate-300 block leading-none">Control de fronteras</span>
              </div>
            </div>
            <span className="bg-white/10 px-2 py-1 rounded text-[10px] font-semibold">{FUNCIONARIO.nombre}</span>
          </header>
        )}

        <main className="flex-1 overflow-y-auto p-4 flex flex-col">
          {vista === 'login' && <Login clave={clave} entrar={alPanel} olvide={() => setVista('recuperar')} />}
          {vista === 'recuperar' && <Recuperar cambiarClave={setClave} volver={() => setVista('login')} />}
          {vista === 'panel' && <Panel ir={setVista} salir={() => setVista('login')} />}
          {vista === 'identidad' && <Identidad volver={alPanel} />}
          {vista === 'menor' && <Menor volver={alPanel} />}
          {vista === 'notarial' && <Notarial volver={alPanel} />}
        </main>

        <footer className="bg-slate-100 border-t border-slate-200 py-2.5 text-center shrink-0 text-[10px] text-slate-500">
          Proyecto académico · datos ficticios
        </footer>
      </div>
    </div>
  );
}
