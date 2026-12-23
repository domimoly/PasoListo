package cl.pasolisto.clientes;

import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.service.annotation.GetExchange;
import tools.jackson.databind.JsonNode;

public interface Vehiculos {

    @GetExchange("/transitos/manifiesto/{manifiesto}")
    JsonNode porManifiesto(@PathVariable String manifiesto);

    @GetExchange("/transitos/abierto/{patente}")
    JsonNode abierto(@PathVariable String patente);

    @GetExchange("/argentina/{patente}")
    boolean sinAvisosEnArgentina(@PathVariable String patente);
}
