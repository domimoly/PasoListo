import { useEffect, useRef } from 'react';
import type { Alerta } from '../../tipos';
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
  const consulta = useDatos<Alerta[]>('/sag/alertas', 2);
  const conocidas = useRef<Set<number> | null>(null);

  useEffect(() => {
    if (!consulta.datos) return;
    const abiertas = consulta.datos.filter((a) => a.estado === 'ABIERTA').map((a) => a.id);
    if (conocidas.current && abiertas.some((id) => !conocidas.current!.has(id))) sonar();
    conocidas.current = new Set(abiertas);
  }, [consulta.datos]);

  return consulta;
}
