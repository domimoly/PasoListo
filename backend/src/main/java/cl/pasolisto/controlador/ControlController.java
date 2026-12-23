package cl.pasolisto.controlador;

import cl.pasolisto.dto.Informes;
import cl.pasolisto.dto.Solicitudes;
import cl.pasolisto.modelo.Control;
import cl.pasolisto.modelo.Transito;
import cl.pasolisto.modelo.Usuario;
import cl.pasolisto.servicio.ControlService;
import cl.pasolisto.servicio.RevisionService;
import cl.pasolisto.servicio.TransitoService;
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
@RequestMapping("/api/control")
@RequiredArgsConstructor
public class ControlController {

    private final ControlService controles;
    private final RevisionService revisiones;
    private final TransitoService transitos;

    @GetMapping
    List<Control> mios(@AuthenticationPrincipal Usuario usuario) {
        return controles.delFuncionario(usuario);
    }

    @GetMapping("/turno")
    Informes.Turno turno(@AuthenticationPrincipal Usuario usuario) {
        return controles.turno(usuario);
    }

    @PostMapping("/identidad")
    Control identidad(@AuthenticationPrincipal Usuario usuario, @Valid @RequestBody Solicitudes.Identidad datos) {
        return controles.identidad(usuario, datos);
    }

    @PostMapping("/menor")
    Control menor(@AuthenticationPrincipal Usuario usuario, @Valid @RequestBody Solicitudes.Menor datos) {
        return controles.menor(usuario, datos);
    }

    @PostMapping("/notarial")
    Control notarial(@AuthenticationPrincipal Usuario usuario, @Valid @RequestBody Solicitudes.Notarial datos) {
        return controles.notarial(usuario, datos);
    }

    @GetMapping("/tramites/{codigo}")
    Informes.Hallado buscar(@PathVariable String codigo) {
        return revisiones.buscar(codigo);
    }

    @PostMapping("/tramites/{folio}")
    Informes.Hallado decidir(@AuthenticationPrincipal Usuario usuario, @PathVariable String folio, @Valid @RequestBody Solicitudes.Decision datos) {
        return revisiones.decidir(usuario, folio, datos);
    }

    @GetMapping("/transitos")
    List<Transito> enInspeccion() {
        return transitos.enInspeccion();
    }

    @PostMapping("/transitos/{id}")
    Informes.Detalle cambiar(@AuthenticationPrincipal Usuario usuario, @PathVariable Long id, @Valid @RequestBody Solicitudes.CambioTransito datos) {
        return transitos.cambiar(usuario, id, datos.estado());
    }
}
