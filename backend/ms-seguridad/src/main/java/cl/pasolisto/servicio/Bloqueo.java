package cl.pasolisto.servicio;

import java.time.Duration;
import java.time.Instant;
import java.time.InstantSource;
import java.util.LinkedHashMap;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class Bloqueo {

    static final int MAX_CUENTAS = 20_000;

    private static final int MAX_FALLOS = 5;
    private static final Duration ESPERA = Duration.ofMinutes(5);

    private record Fallos(int cantidad, Instant ultimo) {
    }

    private final InstantSource reloj;
    private final Map<String, Fallos> fallos = new LinkedHashMap<>() {
        @Override
        protected boolean removeEldestEntry(Map.Entry<String, Fallos> mayor) {
            return size() > MAX_CUENTAS;
        }
    };

    public synchronized boolean activo(String documento) {
        Fallos f = fallos.get(documento);
        if (f == null || f.cantidad() < MAX_FALLOS) return false;
        if (reloj.instant().isBefore(f.ultimo().plus(ESPERA))) return true;
        fallos.remove(documento);
        return false;
    }

    public synchronized void anotar(String documento) {
        Fallos previo = fallos.remove(documento);
        fallos.put(documento, new Fallos(previo == null ? 1 : previo.cantidad() + 1, reloj.instant()));
    }

    public synchronized void olvidar(String documento) {
        fallos.remove(documento);
    }
}
