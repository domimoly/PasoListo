import { useEffect, useRef } from 'react';
import type { Novedades } from '../../tipos';
import { useDatos } from '../../util/useDatos';

function sonar() {
  const audio = new AudioContext();
  [0, 0.28].forEach((inicio) => {
    const tono = audio.createOscillator();
    const volumen = audio.createGain();
    tono.frequency.value = 880;
    volumen.gain.value = 0.15;
    tono.connect(volumen).connect(audio.destination);
    tono.start(audio.currentTime + inicio);
    tono.stop(audio.currentTime + inicio + 0.18);
  });
}

export function useAlertas() {
  const { datos } = useDatos<Novedades>('/sag/alertas/novedades', 2);
  const conocida = useRef<number | null>(null);

  useEffect(() => {
    if (!datos) return;
    if (conocida.current !== null && datos.ultima > conocida.current) sonar();
    conocida.current = datos.ultima;
  }, [datos]);

  return datos;
}
