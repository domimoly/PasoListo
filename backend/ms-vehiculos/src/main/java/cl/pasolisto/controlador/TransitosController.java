package cl.pasolisto.controlador;

import cl.pasolisto.comun.EstadoTransito;
import cl.pasolisto.comun.Pase;
import cl.pasolisto.dto.Transitos;
import cl.pasolisto.modelo.Transito;
import cl.pasolisto.servicio.TransitoService;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class TransitosController {

    private final TransitoService transitos;

    @GetMapping("/api/admin/transitos")
    Transitos.Pagina buscar(@RequestParam(required = false) String paso, @RequestParam(required = false) EstadoTransito estado,
                            @RequestParam(required = false) String texto, @RequestParam(defaultValue = "0") int pagina) {
        return transitos.buscar(paso, estado, texto, pagina);
    }

    @GetMapping("/api/admin/transitos/{id}")
    Transitos.Detalle uno(@PathVariable Long id) {
        return transitos.detalle(id);
    }

    @PostMapping("/api/admin/transitos")
    @ResponseStatus(HttpStatus.CREATED)
    Transitos.Detalle registrar(@AuthenticationPrincipal Pase admin, @Valid @RequestBody Transitos.Nuevo datos) {
        return transitos.registrar(admin, datos);
    }

    @PostMapping("/api/admin/transitos/{id}/inspeccion")
    Transitos.Detalle inspeccionar(@AuthenticationPrincipal Pase admin, @PathVariable Long id) {
        return transitos.cambiar(admin, id, EstadoTransito.INSPECCION);
    }

    @GetMapping("/api/control/transitos")
    List<Transito> enInspeccion() {
        return transitos.enInspeccion();
    }

    @PostMapping("/api/control/transitos/{id}")
    Transitos.Detalle cambiar(@AuthenticationPrincipal Pase funcionario, @PathVariable Long id, @Valid @RequestBody Transitos.Cambio datos) {
        return transitos.cambiar(funcionario, id, datos.estado());
    }
}
