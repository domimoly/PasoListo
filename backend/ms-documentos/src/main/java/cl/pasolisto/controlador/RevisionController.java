package cl.pasolisto.controlador;

import cl.pasolisto.comun.Pase;
import cl.pasolisto.dto.Hallado;
import cl.pasolisto.dto.Solicitudes;
import cl.pasolisto.servicio.RevisionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/control/tramites")
@RequiredArgsConstructor
public class RevisionController {

    private final RevisionService revisiones;

    @GetMapping("/{codigo}")
    Hallado buscar(@PathVariable String codigo) {
        return revisiones.buscar(codigo);
    }

    @PostMapping("/{folio}")
    Hallado decidir(@AuthenticationPrincipal Pase funcionario, @PathVariable String folio, @Valid @RequestBody Solicitudes.Decision datos) {
        return revisiones.decidir(funcionario, folio, datos);
    }
}
