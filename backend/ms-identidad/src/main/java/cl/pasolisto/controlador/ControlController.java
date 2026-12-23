package cl.pasolisto.controlador;

import cl.pasolisto.comun.Pase;
import cl.pasolisto.dto.Controles;
import cl.pasolisto.modelo.Control;
import cl.pasolisto.servicio.ControlService;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/control")
@RequiredArgsConstructor
public class ControlController {

    private final ControlService controles;

    @GetMapping
    List<Control> mios(@AuthenticationPrincipal Pase pase) {
        return controles.delFuncionario(pase);
    }

    @GetMapping("/turno")
    Controles.Turno turno(@AuthenticationPrincipal Pase pase) {
        return controles.turno(pase);
    }

    @PostMapping("/identidad")
    Control identidad(@AuthenticationPrincipal Pase pase, @Valid @RequestBody Controles.Identidad datos) {
        return controles.identidad(pase, datos);
    }

    @PostMapping("/menor")
    Control menor(@AuthenticationPrincipal Pase pase, @Valid @RequestBody Controles.Menor datos) {
        return controles.menor(pase, datos);
    }

    @PostMapping("/notarial")
    Control notarial(@AuthenticationPrincipal Pase pase, @Valid @RequestBody Controles.Notarial datos) {
        return controles.notarial(pase, datos);
    }
}
