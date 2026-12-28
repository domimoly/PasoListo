package cl.pasolisto.controlador;

import cl.pasolisto.dto.Esperas;
import cl.pasolisto.servicio.EsperaService;
import java.time.LocalDate;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class EsperasController {

    private final EsperaService esperas;

    @GetMapping("/api/esperas")
    Esperas.Dia dia(@RequestParam String paso, @RequestParam LocalDate fecha) {
        return esperas.dia(paso, fecha);
    }

    @GetMapping("/api/admin/esperas")
    List<Esperas.Precision> precision() {
        return esperas.precision();
    }
}
