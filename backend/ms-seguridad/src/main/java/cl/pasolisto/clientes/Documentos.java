package cl.pasolisto.clientes;

import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.service.annotation.GetExchange;

public interface Documentos {

    @GetExchange("/personas/{documento}/en-revision")
    long enRevision(@PathVariable String documento);
}
