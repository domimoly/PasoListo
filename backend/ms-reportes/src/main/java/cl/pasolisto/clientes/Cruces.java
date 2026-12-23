package cl.pasolisto.clientes;

import cl.pasolisto.comun.Cruce;
import java.util.List;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.service.annotation.GetExchange;

public interface Cruces {

    @GetExchange("/cruces")
    List<Cruce> entre(@RequestParam String desde, @RequestParam String hasta);
}
