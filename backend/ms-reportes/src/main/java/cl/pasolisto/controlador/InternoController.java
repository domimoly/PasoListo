package cl.pasolisto.controlador;

import cl.pasolisto.comun.Anotacion;
import cl.pasolisto.servicio.AuditoriaService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class InternoController {

    private final AuditoriaService auditoria;

    @PostMapping("/interno/auditoria")
    void guardar(@RequestBody Anotacion datos) {
        auditoria.guardar(datos);
    }
}
