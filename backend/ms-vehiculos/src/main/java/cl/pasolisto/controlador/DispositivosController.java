package cl.pasolisto.controlador;

import cl.pasolisto.comun.Pase;
import cl.pasolisto.modelo.Dispositivo;
import cl.pasolisto.servicio.DispositivoService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/dispositivos")
@RequiredArgsConstructor
public class DispositivosController {

    private final DispositivoService dispositivos;

    @GetMapping
    List<Dispositivo> todos() {
        return dispositivos.todos();
    }

    @PostMapping("/{id}/{accion}")
    Dispositivo accion(@AuthenticationPrincipal Pase admin, @PathVariable Long id, @PathVariable String accion) {
        return dispositivos.accion(admin, id, accion);
    }
}
