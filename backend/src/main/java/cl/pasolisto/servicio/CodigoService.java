package cl.pasolisto.servicio;

import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.stereotype.Service;

@Service
public class CodigoService {

    private static final Duration VIGENCIA = Duration.ofMinutes(5);
    private static final int MAX_INTENTOS = 5;

    private record Codigo(String valor, Instant vence, int fallos) {
    }

    private final SecureRandom azar = new SecureRandom();
    private final Map<String, Codigo> codigos = new ConcurrentHashMap<>();

    public String crear(String uso, String documento) {
        String valor = "%06d".formatted(azar.nextInt(1_000_000));
        codigos.put(uso + documento, new Codigo(valor, Instant.now().plus(VIGENCIA), 0));
        return valor;
    }

    public boolean usar(String uso, String documento, String valor) {
        String llave = uso + documento;
        Codigo codigo = codigos.get(llave);
        if (codigo == null) return false;
        if (Instant.now().isAfter(codigo.vence()) || codigo.fallos() >= MAX_INTENTOS) {
            codigos.remove(llave);
            return false;
        }
        if (!codigo.valor().equals(valor)) {
            codigos.put(llave, new Codigo(codigo.valor(), codigo.vence(), codigo.fallos() + 1));
            return false;
        }
        codigos.remove(llave);
        return true;
    }
}
