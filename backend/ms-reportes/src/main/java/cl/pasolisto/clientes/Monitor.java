package cl.pasolisto.clientes;

import cl.pasolisto.comun.EstadoServicio;
import org.springframework.web.service.annotation.GetExchange;

public interface Monitor {

    @GetExchange("/estado")
    EstadoServicio estado();
}
