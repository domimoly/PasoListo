package cl.pasolisto.clientes;

import org.springframework.web.service.annotation.GetExchange;

public interface Vehiculos {

    @GetExchange("/transitos/inspeccion")
    long enInspeccion();
}
