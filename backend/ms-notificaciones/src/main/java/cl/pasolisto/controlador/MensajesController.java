package cl.pasolisto.controlador;

import cl.pasolisto.comun.Pase;
import cl.pasolisto.modelo.Correo;
import cl.pasolisto.servicio.CorreoService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class MensajesController {

    private final CorreoService correos;

    @GetMapping("/api/cuenta/mensajes")
    List<Correo> mios(@AuthenticationPrincipal Pase usuario) {
        return correos.de(usuario);
    }
}
