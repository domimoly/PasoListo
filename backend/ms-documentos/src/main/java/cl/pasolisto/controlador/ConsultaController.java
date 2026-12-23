package cl.pasolisto.controlador;

import cl.pasolisto.dto.Solicitudes;
import cl.pasolisto.modelo.Tramite;
import cl.pasolisto.servicio.TramiteService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class ConsultaController {

    private final TramiteService tramites;

    @PostMapping("/api/consulta")
    Solicitudes.Consulta consulta(@Valid @RequestBody Solicitudes.BuscarFolio datos) {
        Tramite t = tramites.consultar(datos);
        return new Solicitudes.Consulta(t.getFolio(), t.getTipo(), t.getEstado(), t.getMotivo(), t.getPaso(), t.getFecha(), t.getRevisado());
    }
}
