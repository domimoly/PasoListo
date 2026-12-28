import { Link, Outlet } from 'react-router-dom';
import Accesibilidad from './Accesibilidad';
import Barra, { type Enlace, type Grupo } from './Barra';

type Props = { enlaces: (Enlace | Grupo)[]; perfil: string; cuenta?: Enlace[]; panel?: boolean; contexto?: unknown };

export default function Marco({ enlaces, perfil, cuenta, panel = false, contexto }: Props) {
  const ancho = panel ? 'px-6 lg:px-9' : 'mx-auto w-full max-w-4xl px-5 md:px-8';
  return (
    <div className="flex min-h-dvh flex-col">
      <Barra enlaces={enlaces} perfil={perfil} cuenta={cuenta} />
      <main className={panel ? 'flex flex-1 flex-col' : `flex flex-1 flex-col py-8 md:py-12 ${ancho}`}>
        <Outlet context={contexto} />
      </main>
      <footer className={`py-5 text-sm lg:min-h-24 text-gris ${ancho}`}>Proyecto académico con datos ficticios. <Link to="/privacidad" className="enlace">Privacidad</Link></footer>
      <Accesibilidad flotante />
    </div>
  );
}
