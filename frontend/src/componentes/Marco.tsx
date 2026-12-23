import { Outlet } from 'react-router-dom';
import Barra, { type Enlace, type Grupo } from './Barra';

type Props = { enlaces: (Enlace | Grupo)[]; cuenta?: Enlace[]; panel?: boolean };

export default function Marco({ enlaces, cuenta, panel = false }: Props) {
  const ancho = panel ? 'px-6 lg:px-9' : 'mx-auto w-full max-w-4xl px-5 md:px-8';
  return (
    <div className="flex min-h-dvh flex-col">
      <Barra enlaces={enlaces} cuenta={cuenta} />
      <main className={panel ? 'flex flex-1 flex-col' : `flex flex-1 flex-col py-8 md:py-12 ${ancho}`}>
        <Outlet />
      </main>
      <footer className={`py-5 text-sm text-gris ${ancho}`}>Proyecto académico con datos ficticios</footer>
    </div>
  );
}
