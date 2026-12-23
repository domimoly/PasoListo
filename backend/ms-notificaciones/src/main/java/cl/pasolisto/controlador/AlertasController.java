package cl.pasolisto.controlador;

import cl.pasolisto.comun.Pase;
import cl.pasolisto.modelo.Alerta;
import cl.pasolisto.servicio.AlertaService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class AlertasController {

    record Resolucion(@NotBlank(message = "Elija qué se hizo.") String accion) {
    }

    private final AlertaService alertas;

    @GetMapping({"/api/sag/alertas", "/api/admin/alertas"})
    List<Alerta> todas() {
        return alertas.todas();
    }

    @PostMapping("/api/sag/alertas/{id}/resolver")
    Alerta resolver(@AuthenticationPrincipal Pase inspector, @PathVariable Long id, @Valid @RequestBody Resolucion datos) {
        return alertas.resolver(inspector, id, datos.accion());
    }

    @PostMapping("/api/sag/alertas/{id}/escalar")
    Alerta escalar(@AuthenticationPrincipal Pase inspector, @PathVariable Long id) {
        return alertas.escalar(inspector, id);
    }
}
