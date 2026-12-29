package cl.pasolisto.controlador;

import cl.pasolisto.comun.Cruce;
import cl.pasolisto.comun.Olvido;
import cl.pasolisto.modelo.TipoTramite;
import cl.pasolisto.servicio.Notaria;
import cl.pasolisto.servicio.TramiteService;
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

    record Pendientes(long vehiculos, long declaraciones) {
    }

    record Retencion(String accion, String inspector) {
    }

    private final TramiteService tramites;
    private final Notaria notaria;

    @GetMapping("/notaria/{folio}")
    boolean autorizacionValida(@PathVariable String folio) {
        return notaria.autorizacionValida(folio);
    }

    @PostMapping("/tramites/{folio}/retener")
    void retener(@PathVariable String folio, @RequestBody Retencion datos) {
        tramites.retener(folio, datos.accion(), datos.inspector());
    }

    @GetMapping("/personas/{documento}/en-revision")
    long enRevision(@PathVariable String documento) {
        return tramites.enRevision(documento);
    }

    @PostMapping("/olvidar")
    void olvidar(@RequestBody Olvido datos) {
        tramites.olvidar(datos.documento());
    }

    @GetMapping("/pendientes")
    Pendientes pendientes() {
        return new Pendientes(tramites.pendientes(TipoTramite.VEHICULO), tramites.pendientes(TipoTramite.SAG));
    }

    @GetMapping("/cruces")
    List<Cruce> cruces(@RequestParam LocalDateTime desde, @RequestParam LocalDateTime hasta) {
        return tramites.cruces(desde, hasta);
    }
}
