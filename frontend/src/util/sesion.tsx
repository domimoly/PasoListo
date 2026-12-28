import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Rol, Sesion } from '../tipos';
import { guardarSesion, leerSesion, pedir } from './api';

type Contexto = { sesion: Sesion | null; aviso: string; entrar: (s: Sesion) => void; salir: (aviso?: string) => void };

const SesionContext = createContext<Contexto>({ sesion: null, aviso: '', entrar: () => {}, salir: () => {} });

export const INICIO: Record<Rol, string> = { TURISTA: '/tramites', PDI: '/control', SAG: '/sag', ADMIN: '/admin' };

export function ProveedorSesion({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState(leerSesion);
  const [aviso, setAviso] = useState('');

  const cambiar = (s: Sesion | null, motivo = '') => {
    guardarSesion(s);
    setSesion(s);
    setAviso(motivo);
  };

  useEffect(() => {
    const terminar = () => setSesion(null);
    window.addEventListener('sesion-terminada', terminar);
    return () => window.removeEventListener('sesion-terminada', terminar);
  }, []);

  const salir = (motivo?: string) => {
    if (sesion) pedir('/acceso/salir', 'POST', { token: sesion.token }).catch(() => {});
    cambiar(null, motivo);
  };

  return <SesionContext value={{ sesion, aviso, entrar: (s) => cambiar(s), salir }}>{children}</SesionContext>;
}

export const useSesion = () => useContext(SesionContext);
