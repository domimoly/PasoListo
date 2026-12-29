package cl.pasolisto.controlador;

import cl.pasolisto.comun.Carta;
import cl.pasolisto.comun.Mensaje;
import cl.pasolisto.comun.Olvido;
import cl.pasolisto.dto.Riesgo;
import cl.pasolisto.servicio.AlertaService;
import cl.pasolisto.servicio.Cartero;
import cl.pasolisto.servicio.CorreoService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/interno")
@RequiredArgsConstructor
public class InternoController {

    record Cierre(String quien, String resolucion) {
    }

    private final AlertaService alertas;
    private final CorreoService correos;
    private final Cartero cartero;

    @PostMapping("/correos")
    void correo(@RequestBody Mensaje mensaje) {
        correos.entregar(mensaje);
    }

    @PostMapping("/olvidar")
    void olvidar(@RequestBody Olvido datos) {
        correos.olvidar(datos.documento());
    }

    @PostMapping("/declaraciones/olvidar")
    void olvidarDeclaraciones(@RequestBody List<String> folios) {
        alertas.olvidar(folios);
    }

    @PostMapping("/cartas")
    void carta(@RequestBody Carta carta) {
        cartero.enviar(carta);
    }

    @PostMapping("/alertas")
    void crear(@RequestBody Riesgo riesgo) {
        alertas.crear(riesgo);
    }

    @PostMapping("/alertas/{folio}/cerrar")
    void cerrar(@PathVariable String folio, @RequestBody Cierre datos) {
        alertas.cerrarPorTramite(folio, datos.quien(), datos.resolucion());
    }

    @GetMapping("/alertas/{folio}/escalada")
    boolean escalada(@PathVariable String folio) {
        return alertas.escalada(folio);
    }

    @GetMapping("/alertas/sin-resolver")
    long sinResolver() {
        return alertas.sinResolver();
    }
}
