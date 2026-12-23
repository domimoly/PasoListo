package cl.pasolisto.controlador;

import cl.pasolisto.modelo.Control;
import cl.pasolisto.servicio.ControlService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class PersonasController {

    private final ControlService controles;

    @GetMapping("/api/admin/personas")
    List<Control> personas() {
        return controles.ultimos();
    }
}
