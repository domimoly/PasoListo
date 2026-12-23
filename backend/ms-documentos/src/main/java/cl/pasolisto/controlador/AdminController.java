package cl.pasolisto.controlador;

import cl.pasolisto.modelo.TipoTramite;
import cl.pasolisto.modelo.Tramite;
import cl.pasolisto.servicio.TramiteService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final TramiteService tramites;

    @GetMapping("/vehiculos")
    List<Tramite> vehiculos() {
        return tramites.enviados(TipoTramite.VEHICULO);
    }

    @GetMapping("/declaraciones")
    List<Tramite> declaraciones() {
        return tramites.enviados(TipoTramite.SAG);
    }
}
