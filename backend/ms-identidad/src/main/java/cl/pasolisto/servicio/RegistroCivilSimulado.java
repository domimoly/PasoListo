package cl.pasolisto.servicio;

import cl.pasolisto.comun.Validador;
import java.util.Set;
import org.springframework.stereotype.Service;

@Service
public class RegistroCivilSimulado implements RegistroCivil {

    private static final Set<String> CON_ALERTA = Set.of("99999999-9", "AB000000");

    @Override
    public boolean documentoVigente(String documento) {
        return !CON_ALERTA.contains(Validador.normalizar(documento));
    }
}
