package cl.pasolisto.clientes;

import org.springframework.web.service.annotation.GetExchange;

public interface Notificaciones {

    @GetExchange("/alertas/sin-resolver")
    long alertasSinResolver();
}
