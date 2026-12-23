package cl.pasolisto.clientes;

import org.springframework.web.service.annotation.GetExchange;

public interface Documentos extends Cruces {

    record Pendientes(long vehiculos, long declaraciones) {
    }

    @GetExchange("/pendientes")
    Pendientes pendientes();
}
