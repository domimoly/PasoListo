import { useId, type InputHTMLAttributes } from 'react';

type Props = {
  etiqueta: string;
  valor: string;
  alCambiar: (valor: string) => void;
  error?: string;
  ayuda?: string;
  opciones?: string[];
} & Pick<InputHTMLAttributes<HTMLInputElement>, 'type' | 'placeholder' | 'inputMode' | 'autoComplete' | 'autoFocus' | 'max' | 'maxLength'>;

export default function Campo({ etiqueta, valor, alCambiar, error, ayuda, opciones, ...resto }: Props) {
  const id = useId();
  const comun = {
    id,
    value: valor,
    className: 'entrada',
    'aria-invalid': Boolean(error),
    'aria-describedby': error || ayuda ? `${id}-nota` : undefined,
  };
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="font-semibold">{etiqueta}</label>
      {opciones ? (
        <select {...comun} onChange={(e) => alCambiar(e.target.value)}>
          <option value="">Elija una opción</option>
          {opciones.map((o) => <option key={o}>{o}</option>)}
        </select>
      ) : (
        <input {...comun} {...resto} onChange={(e) => alCambiar(e.target.value)} />
      )}
      {(error || ayuda) && (
        <span id={`${id}-nota`} className={error ? 'font-medium text-mal' : 'text-gris'}>{error || ayuda}</span>
      )}
    </div>
  );
}

type Elegir = { etiqueta: string; opciones: string[]; valor: string; alCambiar: (valor: string) => void; error?: string };

export function Opciones({ etiqueta, opciones, valor, alCambiar, error }: Elegir) {
  const nombre = useId();
  return (
    <fieldset>
      <legend className="mb-1.5 font-semibold">{etiqueta}</legend>
      <div className="flex flex-wrap gap-2">
        {opciones.map((o) => (
          <label key={o} className="flex min-h-12 flex-1 cursor-pointer items-center gap-2.5 border-2 border-tinta bg-campo px-3 has-checked:bg-tinta has-checked:text-papel has-focus-visible:outline-3 has-focus-visible:outline-azul">
            <input type="radio" name={nombre} checked={valor === o} onChange={() => alCambiar(o)} className="size-5 accent-rojo" />
            {o}
          </label>
        ))}
      </div>
      {error && <span className="mt-1.5 block font-medium text-mal">{error}</span>}
    </fieldset>
  );
}
