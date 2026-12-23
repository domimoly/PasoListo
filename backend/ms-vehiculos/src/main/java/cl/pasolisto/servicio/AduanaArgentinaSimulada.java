package cl.pasolisto.servicio;

import java.util.Set;
import org.springframework.stereotype.Service;

@Service
public class AduanaArgentinaSimulada implements AduanaArgentina {

    private static final Set<String> CON_AVISO = Set.of("AF123GT");

    @Override
    public boolean sinAvisos(String patente) {
        return !CON_AVISO.contains(patente);
    }
}
