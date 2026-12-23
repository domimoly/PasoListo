import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Rol, Sesion } from '../tipos';
import { guardarSesion, leerSesion } from './api';

type Contexto = { sesion: Sesion | null; entrar: (s: Sesion) => void; salir: () => void };

const SesionContext = createContext<Contexto>({ sesion: null, entrar: () => {}, salir: () => {} });

export const INICIO: Record<Rol, string> = { TURISTA: '/tramites', PDI: '/control', SAG: '/sag', ADMIN: '/admin' };

export function ProveedorSesion({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState(leerSesion);

  const cambiar = (s: Sesion | null) => {
    guardarSesion(s);
    setSesion(s);
  };

  useEffect(() => {
    const terminar = () => setSesion(null);
    window.addEventListener('sesion-terminada', terminar);
    return () => window.removeEventListener('sesion-terminada', terminar);
  }, []);

  return <SesionContext value={{ sesion, entrar: cambiar, salir: () => cambiar(null) }}>{children}</SesionContext>;
}

export const useSesion = () => useContext(SesionContext);
