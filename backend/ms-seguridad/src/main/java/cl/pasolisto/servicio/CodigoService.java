package cl.pasolisto.servicio;

import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.time.InstantSource;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class CodigoService {

    private static final Duration VIGENCIA = Duration.ofMinutes(5);
    private static final Duration ESPERA = Duration.ofMinutes(15);
    private static final int MAX_FALLOS = 5;
    private static final int MAX_PEDIDOS = 5;

    private record Codigo(String valor, Instant vence, Instant desde, int pedidos, int fallos) {

        boolean olvidado(Instant ahora) {
            return ahora.isAfter(vence) && ahora.isAfter(desde.plus(ESPERA));
        }

        Codigo conFallo() {
            return new Codigo(valor, vence, desde, pedidos, fallos + 1);
        }
    }

    private final InstantSource reloj;
    private final SecureRandom azar = new SecureRandom();
    private final Map<String, Codigo> codigos = new HashMap<>();

    public synchronized Optional<String> crear(String uso, String documento) {
        Instant ahora = reloj.instant();
        codigos.values().removeIf(c -> c.olvidado(ahora));
        String llave = uso + documento;
        Codigo previo = codigos.getOrDefault(llave, new Codigo(null, ahora, ahora, 0, 0));
        if (previo.fallos() >= MAX_FALLOS || previo.pedidos() >= MAX_PEDIDOS) return Optional.empty();
        String valor = "%06d".formatted(azar.nextInt(1_000_000));
        codigos.put(llave, new Codigo(valor, ahora.plus(VIGENCIA), previo.desde(), previo.pedidos() + 1, previo.fallos()));
        return Optional.of(valor);
    }

    public synchronized boolean usar(String uso, String documento, String valor) {
        String llave = uso + documento;
        Codigo codigo = codigos.get(llave);
        if (codigo == null || reloj.instant().isAfter(codigo.vence()) || codigo.fallos() >= MAX_FALLOS) return false;
        if (!codigo.valor().equals(valor)) {
            codigos.put(llave, codigo.conFallo());
            return false;
        }
        codigos.remove(llave);
        return true;
    }
}
