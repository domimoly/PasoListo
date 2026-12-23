import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronDown, CircleUser, Menu, UserPen, X, type LucideIcon } from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';
import { useSesion } from '../util/sesion';
import { documento, ROLES } from '../util/textos';
import Accesibilidad from './Accesibilidad';
import Logo from './Logo';
import Salir from './Salir';

export type Enlace = { a: string; texto: string; icono: LucideIcon; exacto?: boolean; punto?: boolean };
export type Grupo = { texto: string; icono: LucideIcon; enlaces: Enlace[] };

const OPCION = 'flex min-h-12 items-center gap-2.5 px-6 whitespace-nowrap hover:bg-[#2b2b2b] lg:min-h-16 lg:gap-2 lg:px-2.5 xl:px-3.5';
const DIBUJO = 'size-5 shrink-0 lg:hidden xl:block';
const ACTIVA = 'aria-[current=page]:bg-curso aria-[current=page]:font-bold aria-[current=page]:text-[#111111]';

function Flecha({ abierta }: { abierta: boolean }) {
  return <ChevronDown aria-hidden className={`size-5 shrink-0 transition-transform motion-reduce:transition-none ${abierta ? 'rotate-180' : ''}`} />;
}

function Punto({ className = '' }: { className?: string }) {
  return <span aria-hidden className={`size-2.5 rounded-full border border-[#111111] bg-[#ff4d4d] ${className}`} />;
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

type PropsDesplegable = { texto: string; icono: LucideIcon; activo?: boolean; derecha?: boolean; children: ReactNode };

function Desplegable({ texto, icono: Icono, activo = false, derecha = false, children }: PropsDesplegable) {
  const { abierto, alternar, caja } = useDesplegable<HTMLDivElement>();
  return (
    <div ref={caja} className="lg:relative">
      <button
        type="button"
        aria-expanded={abierto}
        onClick={alternar}
        className={`${OPCION} w-full ${activo ? 'bg-curso font-bold text-[#111111] hover:bg-curso' : ''}`}
      >
        <Icono aria-hidden className={DIBUJO} /> <span className="flex-1 text-left">{texto}</span> <Flecha abierta={abierto} />
      </button>
      {abierto && (
        <div className={`bg-[#1f1f1f] pl-4 lg:absolute lg:top-full lg:z-30 lg:min-w-full lg:border lg:border-[#444444] lg:bg-[#111111] lg:pl-0 ${derecha ? 'lg:right-0' : 'lg:left-0'}`}>
          {children}
        </div>
      )}
    </div>
  );
}

function Opcion({ a, texto, icono: Icono, exacto, punto }: Enlace) {
  return (
    <NavLink to={a} end={exacto} className={`${OPCION} ${ACTIVA}`}>
      <Icono aria-hidden className={DIBUJO} /> {texto}
      {punto && <><Punto className="-ml-1 self-start mt-4 lg:mt-5.5" /><span className="sr-only">, hay alertas nuevas</span></>}
    </NavLink>
  );
}

function SubOpcion({ a, texto, icono: Icono, exacto }: Enlace) {
  return (
    <NavLink to={a} end={exacto} className={`flex min-h-12 items-center gap-2.5 px-6 whitespace-nowrap hover:bg-[#2b2b2b] lg:px-4 ${ACTIVA}`}>
      <Icono aria-hidden className="size-5 shrink-0" /> {texto}
    </NavLink>
  );
}

type Props = { enlaces: (Enlace | Grupo)[]; perfil: string; cuenta?: Enlace[] };

export default function Barra({ enlaces, perfil, cuenta = [] }: Props) {
  const { sesion } = useSesion();
  const { abierto, alternar, caja } = useDesplegable<HTMLElement>();
  const { pathname } = useLocation();
  const hayPunto = enlaces.some((e) => 'punto' in e && e.punto);

  return (
    <header ref={caja} className="no-imprimir z-20 border-b border-[#444444] bg-[#111111] text-white lg:sticky lg:top-0">
      <div className="lg:flex lg:items-start lg:px-3 xl:px-5">
        <div className="flex min-h-16 items-center justify-between px-6 lg:px-3 xl:pr-6 xl:pl-4">
          <Logo className="h-10" />
          <span aria-hidden className="ml-4 hidden h-9 w-px bg-[#8a8a8a] lg:block xl:ml-6" />
          <button type="button" aria-label="Menú" aria-expanded={abierto} onClick={alternar} className="relative -mr-3 flex size-14 items-center justify-center lg:hidden">
            {hayPunto && !abierto && <Punto className="absolute top-2.5 right-2 size-3" />}
            {abierto ? <X aria-hidden className="size-8" /> : <Menu aria-hidden className="size-8" />}
          </button>
        </div>
        <nav aria-label="Principal" className={`${abierto ? 'flex' : 'hidden'} flex-col border-t border-[#444444] pb-2 lg:flex lg:flex-1 lg:flex-row lg:flex-wrap lg:border-0 lg:pb-0`}>
          {enlaces.map((e) => ('enlaces' in e ? (
            <Desplegable key={e.texto} texto={e.texto} icono={e.icono} activo={e.enlaces.some((x) => pathname.startsWith(x.a))}>
              {e.enlaces.map((x) => <SubOpcion key={x.a} {...x} />)}
            </Desplegable>
          ) : <Opcion key={e.a} {...e} />))}
          <div className="lg:ml-auto lg:flex">
            <Accesibilidad className={`${OPCION} w-full`} />
            <Desplegable texto={sesion?.nombre ?? ''} icono={CircleUser} derecha>
              {sesion && <p className="px-6 py-3 text-sm leading-relaxed whitespace-nowrap text-[#c9c9c9] lg:px-4">{sesion.supervisor ? 'Supervisor SAG regional' : ROLES[sesion.rol]}<br />{documento(sesion.documento)}</p>}
              <SubOpcion a={perfil} texto="Mis datos" icono={UserPen} />
              {cuenta.map((x) => <SubOpcion key={x.a} {...x} />)}
            </Desplegable>
            <Salir className={`${OPCION} w-full lg:w-auto`} />
          </div>
        </nav>
      </div>
    </header>
  );
}
