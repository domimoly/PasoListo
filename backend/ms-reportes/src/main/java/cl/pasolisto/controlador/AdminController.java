package cl.pasolisto.controlador;

import cl.pasolisto.dto.Informes;
import cl.pasolisto.modelo.Auditoria;
import cl.pasolisto.servicio.AuditoriaService;
import cl.pasolisto.servicio.ReporteService;
import cl.pasolisto.servicio.SistemaService;
import java.time.LocalDate;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final ReporteService reportes;
    private final SistemaService sistema;
    private final AuditoriaService auditoria;

    @GetMapping("/resumen")
    Informes.Resumen resumen() {
        return reportes.resumen();
    }

    @GetMapping("/reportes")
    Informes.Reporte reporte(@RequestParam(defaultValue = "TODO") Informes.Tipo tipo, @RequestParam LocalDate desde, @RequestParam LocalDate hasta,
                             @RequestParam(required = false) String paso) {
        return reportes.reporte(tipo, desde, hasta, paso);
    }

    @GetMapping("/infraestructura")
    Informes.Infraestructura infraestructura() {
        return sistema.infraestructura();
    }

    @GetMapping("/auditoria")
    List<Auditoria> auditoria(@RequestParam(defaultValue = "0") int pagina) {
        return auditoria.ultimos(pagina);
    }
}
