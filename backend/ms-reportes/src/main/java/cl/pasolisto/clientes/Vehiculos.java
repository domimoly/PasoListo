package cl.pasolisto.clientes;

import java.time.LocalDateTime;
import org.springframework.web.service.annotation.GetExchange;

public interface Vehiculos extends Cruces {

    record EnLinea(long enLinea, long total) {
    }

    @GetExchange("/transitos/primero")
    LocalDateTime primero();

    @GetExchange("/dispositivos")
    EnLinea dispositivos();
}
