package cl.pasolisto.clientes;

import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.service.annotation.GetExchange;

public interface Identidad {

    @GetExchange("/documentos/{documento}")
    boolean documentoVigente(@PathVariable String documento);
}
