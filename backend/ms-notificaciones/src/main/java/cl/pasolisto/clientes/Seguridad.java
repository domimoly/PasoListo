package cl.pasolisto.clientes;

import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.service.annotation.GetExchange;

public interface Seguridad {

    record Persona(String nombre, String correo) {
    }

    @GetExchange("/personas/{documento}")
    Persona persona(@PathVariable String documento);
}
