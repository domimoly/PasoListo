package cl.pasolisto.clientes;

import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.service.annotation.GetExchange;

public interface Alertas {

    @GetExchange("/alertas/{folio}/escalada")
    boolean escalada(@PathVariable String folio);
}
