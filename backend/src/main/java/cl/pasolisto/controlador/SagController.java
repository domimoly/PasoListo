package cl.pasolisto.controlador;

import cl.pasolisto.dto.Solicitudes;
import cl.pasolisto.modelo.Alerta;
import cl.pasolisto.modelo.TipoTramite;
import cl.pasolisto.modelo.Tramite;
import cl.pasolisto.modelo.Usuario;
import cl.pasolisto.servicio.AlertaService;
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
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/sag")
@RequiredArgsConstructor
public class SagController {

    private final TramiteService tramites;
    private final AlertaService alertas;

    @GetMapping("/declaraciones")
    List<Tramite> declaraciones() {
        return tramites.enviados(TipoTramite.SAG);
    }

    @PostMapping("/declaraciones/{folio}")
    Tramite decidir(@AuthenticationPrincipal Usuario usuario, @PathVariable String folio, @Valid @RequestBody Solicitudes.Decision datos) {
        return tramites.decidir(usuario, folio, datos);
    }

    @GetMapping("/alertas")
    List<Alerta> alertas() {
        return alertas.todas();
    }

    @PostMapping("/alertas/{id}/resolver")
    Alerta resolver(@AuthenticationPrincipal Usuario usuario, @PathVariable Long id, @Valid @RequestBody Solicitudes.Resolucion datos) {
        return alertas.resolver(usuario, id, datos.accion());
    }

    @PostMapping("/alertas/{id}/escalar")
    Alerta escalar(@AuthenticationPrincipal Usuario usuario, @PathVariable Long id) {
        return alertas.escalar(usuario, id);
    }
}
