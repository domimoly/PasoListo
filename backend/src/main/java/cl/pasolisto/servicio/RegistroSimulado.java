package cl.pasolisto.servicio;

import java.util.Set;
import org.springframework.stereotype.Service;

@Service
public class RegistroSimulado implements RegistroExterno {

    private static final Set<String> CON_ALERTA = Set.of("99999999-9", "AB000000");
    private static final Set<String> FOLIOS_RECHAZADOS = Set.of("0000");
    private static final Set<String> PATENTES_CON_AVISO = Set.of("AF123GT");

    @Override
    public boolean documentoVigente(String documento) {
        return !CON_ALERTA.contains(Validador.normalizar(documento));
    }

    @Override
    public boolean autorizacionValida(String folio) {
        return !FOLIOS_RECHAZADOS.contains(folio.trim());
    }

    @Override
    public boolean vehiculoSinAvisosEnArgentina(String patente) {
        return !PATENTES_CON_AVISO.contains(patente);
    }
}
