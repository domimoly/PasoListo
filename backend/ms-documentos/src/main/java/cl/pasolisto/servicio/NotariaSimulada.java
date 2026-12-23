package cl.pasolisto.servicio;

import java.util.Set;
import org.springframework.stereotype.Service;

@Service
public class NotariaSimulada implements Notaria {

    private static final Set<String> RECHAZADOS = Set.of("0000");

    @Override
    public boolean autorizacionValida(String folio) {
        return !RECHAZADOS.contains(folio.trim());
    }
}
