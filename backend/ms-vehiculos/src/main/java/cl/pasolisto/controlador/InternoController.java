package cl.pasolisto.controlador;

import cl.pasolisto.comun.Cruce;
import cl.pasolisto.comun.EstadoTransito;
import cl.pasolisto.dto.Transitos;
import cl.pasolisto.modelo.Dispositivo;
import cl.pasolisto.modelo.EstadoDispositivo;
import cl.pasolisto.modelo.Transito;
import cl.pasolisto.repositorio.TransitoRepository;
import cl.pasolisto.servicio.AduanaArgentina;
import cl.pasolisto.servicio.DispositivoService;
import cl.pasolisto.servicio.TransitoService;
import java.time.LocalDateTime;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/interno")
@RequiredArgsConstructor
public class InternoController {

    record EnLinea(long enLinea, long total) {
    }

    private final TransitoService transitos;
    private final TransitoRepository repositorio;
    private final DispositivoService dispositivos;
    private final AduanaArgentina argentina;

    @GetMapping("/transitos/manifiesto/{manifiesto}")
    Transitos.Detalle porManifiesto(@PathVariable String manifiesto) {
        return transitos.porManifiesto(manifiesto).orElse(null);
    }

    @GetMapping("/transitos/abierto/{patente}")
    Transitos.Detalle abierto(@PathVariable String patente) {
        return transitos.abierto(patente).orElse(null);
    }

    @GetMapping("/transitos/inspeccion")
    long enInspeccion() {
        return repositorio.countByEstado(EstadoTransito.INSPECCION);
    }

    @GetMapping("/transitos/primero")
    LocalDateTime primero() {
        return repositorio.findFirstByOrderByFechaAsc().map(Transito::getFecha).orElse(null);
    }

    @GetMapping("/argentina/{patente}")
    boolean sinAvisosEnArgentina(@PathVariable String patente) {
        return argentina.sinAvisos(patente);
    }

    @GetMapping("/dispositivos")
    EnLinea dispositivos() {
        List<Dispositivo> lista = dispositivos.todos();
        return new EnLinea(lista.stream().filter(d -> d.getEstado() != EstadoDispositivo.SIN_RESPUESTA).count(), lista.size());
    }

    @GetMapping("/cruces")
    List<Cruce> cruces(@RequestParam LocalDateTime desde, @RequestParam LocalDateTime hasta) {
        return transitos.cruces(desde, hasta);
    }
}
