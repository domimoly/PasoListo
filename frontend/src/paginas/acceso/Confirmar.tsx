import type { FormEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import Aviso from '../../componentes/Aviso';
import Campo from '../../componentes/Campo';
import Titulo from '../../componentes/Titulo';
import Portada from './Portada';

type Props = {
  titulo: string;
  texto: string;
  boton: string;
  codigoDemo: string | null;
  campo: { valor: string; error?: string; alCambiar: (valor: string) => void };
  aviso: string;
  enviando: boolean;
  enviar: (e: FormEvent) => void;
  volver: () => void;
};

export default function Confirmar({ titulo, texto, boton, codigoDemo, campo, aviso, enviando, enviar, volver }: Props) {
  return (
    <Portada>
      <form onSubmit={enviar} noValidate className="flex flex-col gap-6">
        <Titulo>{titulo}</Titulo>
        <p className="text-lg text-gris">{texto}</p>
        {codigoDemo && <Aviso tono="azul">Correo de prueba: su código es <strong>{codigoDemo}</strong></Aviso>}
        <Campo etiqueta="Código de 6 dígitos" inputMode="numeric" autoComplete="one-time-code" maxLength={6} {...campo} />
        {aviso && <Aviso>{aviso}</Aviso>}
        <button type="submit" className="boton min-h-14" disabled={enviando}>{boton} <ArrowRight aria-hidden className="size-5" /></button>
        <button type="button" className="enlace self-start py-2" onClick={volver}>Volver</button>
      </form>
    </Portada>
  );
}
