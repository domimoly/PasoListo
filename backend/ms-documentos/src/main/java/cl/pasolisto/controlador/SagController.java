package cl.pasolisto.controlador;

import cl.pasolisto.comun.Pase;
import cl.pasolisto.dto.Solicitudes;
import cl.pasolisto.dto.Turno;
import cl.pasolisto.modelo.Tramite;
import cl.pasolisto.servicio.RevisionService;
import cl.pasolisto.servicio.TramiteService;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/sag")
@RequiredArgsConstructor
public class SagController {

    private final TramiteService tramites;
    private final RevisionService revisiones;

    @GetMapping("/turno")
    Turno turno() {
        return tramites.turnoSag();
    }

    @GetMapping("/declaraciones")
    List<Tramite> declaraciones(@RequestParam(defaultValue = "false") boolean revisadas, @RequestParam(defaultValue = "0") int pagina) {
        return tramites.declaraciones(revisadas, pagina);
    }

    @GetMapping("/declaraciones/{folio}")
    Tramite una(@PathVariable String folio) {
        return tramites.declaracion(folio);
    }

    @PostMapping("/declaraciones/{folio}")
    Tramite decidir(@AuthenticationPrincipal Pase inspector, @PathVariable String folio, @Valid @RequestBody Solicitudes.Decision datos) {
        return revisiones.declaracion(inspector, folio, datos);
    }
}
