import type { ReactNode } from 'react';
import { ArrowLeft, CircleHelp, Search, ShieldCheck } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import Accesibilidad from '../../componentes/Accesibilidad';
import Logo from '../../componentes/Logo';

const MAS = [
  { a: '/consultar', texto: 'Consultar un folio', icono: Search },
  { a: '/ayuda', texto: 'Ayuda', icono: CircleHelp },
  { a: '/privacidad', texto: 'Privacidad', icono: ShieldCheck },
];

export default function Portada({ volver = false, children }: { volver?: boolean; children: ReactNode }) {
  const { pathname } = useLocation();
  return (
    <div className="flex min-h-dvh flex-col lg:flex-row">
      <header className="relative flex flex-col justify-between gap-10 overflow-hidden bg-[#1d3557] px-6 pt-6 pb-28 text-white lg:w-[52%] lg:px-14 lg:pt-12 lg:pb-12">
        <Logo className="h-12 self-start lg:h-16" />
        <div className="relative z-10 max-w-xl lg:mb-auto lg:pt-20">
          <p className="text-4xl leading-none font-extrabold tracking-tight lg:text-7xl">Cruce la frontera con todo listo</p>
          <p className="mt-6 hidden max-w-md text-xl leading-snug lg:block">Declare su vehículo, sus mascotas y sus alimentos antes de viajar. En el paso solo muestra su folio.</p>
        </div>
        <svg aria-hidden viewBox="0 0 800 340" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-22 w-full lg:h-[38%]">
          <path fill="#457b9d" d="M0 190 90 100l110 90 90-80 90 90 150-140 110 110 70-50 90 80v110H0z" />
          <path fill="#f8f9fa" d="M0 300 150 120l70 80L380 20l130 160 80-90 210 210v40H0z" />
          <path fill="#a8dadc" d="m380 20 130 160-60 120H330l80-150zM150 120l70 80-30 100h-60l50-110zM590 90l210 210H650l-20-110z" />
          <path fill="#e63946" d="M0 300h800v40H0z" />
        </svg>
      </header>
      <div className="flex flex-1 flex-col px-6 lg:px-14">
        <div className="flex justify-end pt-3 lg:pt-6"><Accesibilidad className="font-semibold" /></div>
        <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-8">
          {volver && <Link to="/" className="enlace mb-3 flex items-center gap-2 self-start py-2"><ArrowLeft aria-hidden className="size-5" /> Volver</Link>}
          {children}
        </main>
        <nav aria-label="Sin entrar a su cuenta" className="mx-auto flex w-full max-w-md flex-wrap gap-x-7 pb-3 lg:max-w-none lg:justify-end lg:pr-12">
          {MAS.filter((x) => x.a !== pathname).map(({ a, texto, icono: Icono }) => (
            <Link key={a} to={a} className="enlace flex items-center gap-2 py-2"><Icono aria-hidden className="size-5" /> {texto}</Link>
          ))}
        </nav>
        <footer className="mx-auto w-full max-w-md pb-6 text-sm text-gris">
          Proyecto académico con datos ficticios. No pertenece a Aduanas, a la PDI ni al SAG.
        </footer>
      </div>
      <Accesibilidad flotante />
    </div>
  );
}
