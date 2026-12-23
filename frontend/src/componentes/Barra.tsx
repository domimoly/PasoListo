import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronDown, Menu, X } from 'lucide-react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useSesion } from '../util/sesion';
import { ROLES } from '../util/textos';
import Accesibilidad from './Accesibilidad';
import Logo from './Logo';

export type Enlace = { a: string; texto: string; exacto?: boolean };
export type Grupo = { texto: string; enlaces: Enlace[] };

const OPCION = 'flex min-h-12 items-center px-6 whitespace-nowrap hover:bg-[#2b2b2b] lg:min-h-16 lg:px-2 xl:px-4';
const ACTIVA = 'aria-[current=page]:bg-curso aria-[current=page]:font-bold aria-[current=page]:text-[#111111]';

function Flecha({ abierta }: { abierta: boolean }) {
  return <ChevronDown aria-hidden className={`size-5 shrink-0 transition-transform motion-reduce:transition-none ${abierta ? 'rotate-180' : ''}`} />;
}

function useDesplegable<T extends HTMLElement>() {
  const [abierto, setAbierto] = useState(false);
  const caja = useRef<T>(null);
  const { pathname } = useLocation();

  useEffect(() => setAbierto(false), [pathname]);

  useEffect(() => {
    if (!abierto) return;
    const fuera = (e: PointerEvent) => { if (!caja.current?.contains(e.target as Node)) setAbierto(false); };
    const tecla = (e: KeyboardEvent) => { if (e.key === 'Escape') setAbierto(false); };
    document.addEventListener('pointerdown', fuera);
    document.addEventListener('keydown', tecla);
    return () => {
      document.removeEventListener('pointerdown', fuera);
      document.removeEventListener('keydown', tecla);
    };
  }, [abierto]);

  return { abierto, alternar: () => setAbierto((a) => !a), caja };
}

function Desplegable({ texto, activo = false, derecha = false, children }: { texto: string; activo?: boolean; derecha?: boolean; children: ReactNode }) {
  const { abierto, alternar, caja } = useDesplegable<HTMLDivElement>();
  return (
    <div ref={caja} className="lg:relative">
      <button
        type="button"
        aria-expanded={abierto}
        onClick={alternar}
        className={`${OPCION} w-full justify-between gap-1.5 ${activo ? 'bg-curso font-bold text-[#111111] hover:bg-curso' : ''}`}
      >
        {texto} <Flecha abierta={abierto} />
      </button>
      {abierto && (
        <div className={`bg-[#1f1f1f] pl-4 lg:absolute lg:top-full lg:z-30 lg:min-w-full lg:border lg:border-[#444444] lg:bg-[#111111] lg:pl-0 ${derecha ? 'lg:right-0' : 'lg:left-0'}`}>
          {children}
        </div>
      )}
    </div>
  );
}

function Opcion({ a, texto, exacto }: Enlace) {
  return <NavLink to={a} end={exacto} className={`${OPCION} ${ACTIVA}`}>{texto}</NavLink>;
}

function SubOpcion({ a, texto, exacto }: Enlace) {
  return <NavLink to={a} end={exacto} className={`flex min-h-12 items-center px-6 whitespace-nowrap hover:bg-[#2b2b2b] lg:px-4 ${ACTIVA}`}>{texto}</NavLink>;
}

export default function Barra({ enlaces, cuenta = [] }: { enlaces: (Enlace | Grupo)[]; cuenta?: Enlace[] }) {
  const { sesion, salir } = useSesion();
  const { abierto, alternar, caja } = useDesplegable<HTMLElement>();
  const { pathname } = useLocation();
  const ir = useNavigate();

  const cerrarSesion = () => {
    salir();
    ir('/');
  };

  return (
    <header ref={caja} className="no-imprimir z-20 border-b border-[#444444] bg-[#111111] text-white lg:sticky lg:top-0">
      <div className="lg:flex lg:items-start lg:px-3 xl:px-5">
        <div className="flex min-h-16 items-center justify-between px-6 lg:px-3 xl:pr-6 xl:pl-4">
          <Logo className="h-10" />
          <span aria-hidden className="ml-4 hidden h-9 w-px bg-[#8a8a8a] lg:block xl:ml-6" />
          <button type="button" aria-label="Menú" aria-expanded={abierto} onClick={alternar} className="-mr-3 flex size-14 items-center justify-center lg:hidden">
            {abierto ? <X aria-hidden className="size-8" /> : <Menu aria-hidden className="size-8" />}
          </button>
        </div>
        <nav aria-label="Principal" className={`${abierto ? 'flex' : 'hidden'} flex-col border-t border-[#444444] pb-2 lg:flex lg:flex-1 lg:flex-row lg:flex-wrap lg:border-0 lg:pb-0`}>
          {enlaces.map((e) => ('enlaces' in e ? (
            <Desplegable key={e.texto} texto={e.texto} activo={e.enlaces.some((x) => pathname.startsWith(x.a))}>
              {e.enlaces.map((x) => <SubOpcion key={x.a} {...x} />)}
            </Desplegable>
          ) : <Opcion key={e.a} {...e} />))}
          <div className="lg:ml-auto lg:flex">
            <Accesibilidad className={`${OPCION} w-full gap-2 lg:w-auto`} />
            <Desplegable texto={sesion?.nombre ?? ''} derecha>
              <p className="px-6 py-3 text-sm whitespace-nowrap text-[#b9b9b9] lg:px-4">{sesion && ROLES[sesion.rol]}</p>
              {cuenta.map((x) => <SubOpcion key={x.a} {...x} />)}
              <button type="button" onClick={cerrarSesion} className="flex min-h-12 w-full items-center px-6 whitespace-nowrap hover:bg-[#2b2b2b] lg:px-4">Cerrar sesión</button>
            </Desplegable>
          </div>
        </nav>
      </div>
    </header>
  );
}
