package cl.pasolisto.clientes;

import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.service.annotation.GetExchange;

public interface Notaria {

    @GetExchange("/notaria/{folio}")
    boolean autorizacionValida(@PathVariable String folio);
}
