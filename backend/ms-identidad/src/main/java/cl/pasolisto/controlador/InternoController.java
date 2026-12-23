package cl.pasolisto.controlador;

import cl.pasolisto.comun.Cruce;
import cl.pasolisto.dto.Controles;
import cl.pasolisto.servicio.ControlService;
import cl.pasolisto.servicio.RegistroCivil;
import java.time.LocalDateTime;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/interno")
@RequiredArgsConstructor
public class InternoController {

    private final ControlService controles;
    private final RegistroCivil registro;

    @GetMapping("/documentos/{documento}")
    boolean vigente(@PathVariable String documento) {
        return registro.documentoVigente(documento);
    }

    @PostMapping("/controles")
    void registrar(@RequestBody Controles.Autorizado datos) {
        controles.registrar(datos);
    }

    @GetMapping("/cruces")
    List<Cruce> cruces(@RequestParam LocalDateTime desde, @RequestParam LocalDateTime hasta) {
        return controles.cruces(desde, hasta);
    }
}
