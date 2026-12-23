package cl.pasolisto.controlador;

import cl.pasolisto.dto.Solicitudes;
import cl.pasolisto.modelo.Tramite;
import cl.pasolisto.modelo.Usuario;
import cl.pasolisto.servicio.TramiteService;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/pasajero/tramites")
@RequiredArgsConstructor
public class PasajeroController {

    private final TramiteService tramites;

    @GetMapping
    List<Tramite> mios(@AuthenticationPrincipal Usuario usuario) {
        return tramites.deUsuario(usuario);
    }

    @GetMapping("/{folio}")
    Tramite uno(@AuthenticationPrincipal Usuario usuario, @PathVariable String folio) {
        return tramites.propio(usuario, folio);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    Tramite crear(@AuthenticationPrincipal Usuario usuario, @Valid @RequestBody Solicitudes.DatosTramite datos) {
        return tramites.guardar(usuario, null, datos);
    }

    @PutMapping("/{folio}")
    Tramite continuar(@AuthenticationPrincipal Usuario usuario, @PathVariable String folio, @Valid @RequestBody Solicitudes.DatosTramite datos) {
        return tramites.guardar(usuario, folio, datos);
    }

    @PostMapping("/{folio}/corregir")
    @ResponseStatus(HttpStatus.CREATED)
    Tramite corregir(@AuthenticationPrincipal Usuario usuario, @PathVariable String folio) {
        return tramites.corregir(usuario, folio);
    }

    @DeleteMapping("/{folio}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void eliminar(@AuthenticationPrincipal Usuario usuario, @PathVariable String folio) {
        tramites.eliminar(usuario, folio);
    }
}
