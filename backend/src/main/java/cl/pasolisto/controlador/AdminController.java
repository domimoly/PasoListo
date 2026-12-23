package cl.pasolisto.controlador;

import cl.pasolisto.dto.Informes;
import cl.pasolisto.dto.Solicitudes;
import cl.pasolisto.modelo.Alerta;
import cl.pasolisto.modelo.Auditoria;
import cl.pasolisto.modelo.Control;
import cl.pasolisto.modelo.Dispositivo;
import cl.pasolisto.modelo.EstadoTransito;
import cl.pasolisto.modelo.TipoTramite;
import cl.pasolisto.modelo.Tramite;
import cl.pasolisto.modelo.Transito;
import cl.pasolisto.modelo.Usuario;
import cl.pasolisto.servicio.AlertaService;
import cl.pasolisto.servicio.AuditoriaService;
import cl.pasolisto.servicio.ControlService;
import cl.pasolisto.servicio.ReporteService;
import cl.pasolisto.servicio.SistemaService;
import cl.pasolisto.servicio.TramiteService;
import cl.pasolisto.servicio.TransitoService;
import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final ReporteService reportes;
    private final TransitoService transitos;
    private final TramiteService tramites;
    private final ControlService controles;
    private final AlertaService alertas;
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

    @GetMapping("/transitos")
    Informes.Pagina<Transito> buscar(@RequestParam(required = false) String paso, @RequestParam(required = false) EstadoTransito estado,
                                     @RequestParam(required = false) String texto, @RequestParam(defaultValue = "0") int pagina) {
        return transitos.buscar(paso, estado, texto, pagina);
    }

    @GetMapping("/transitos/{id}")
    Informes.Detalle transito(@PathVariable Long id) {
        return transitos.detalle(id);
    }

    @PostMapping("/transitos")
    @ResponseStatus(HttpStatus.CREATED)
    Informes.Detalle registrar(@AuthenticationPrincipal Usuario usuario, @Valid @RequestBody Solicitudes.NuevoTransito datos) {
        return transitos.registrar(usuario, datos);
    }

    @PostMapping("/transitos/{id}/inspeccion")
    Informes.Detalle inspeccionar(@AuthenticationPrincipal Usuario usuario, @PathVariable Long id) {
        return transitos.cambiar(usuario, id, EstadoTransito.INSPECCION);
    }

    @GetMapping("/personas")
    List<Control> personas() {
        return controles.ultimos();
    }

    @GetMapping("/vehiculos")
    List<Tramite> vehiculos() {
        return tramites.enviados(TipoTramite.VEHICULO);
    }

    @GetMapping("/declaraciones")
    List<Tramite> declaraciones() {
        return tramites.enviados(TipoTramite.SAG);
    }

    @GetMapping("/alertas")
    List<Alerta> alertas() {
        return alertas.todas();
    }

    @GetMapping("/infraestructura")
    Informes.Infraestructura infraestructura() {
        return sistema.infraestructura();
    }

    @GetMapping("/dispositivos")
    List<Dispositivo> dispositivos() {
        return sistema.dispositivos();
    }

    @PostMapping("/dispositivos/{id}/{accion}")
    Dispositivo accion(@AuthenticationPrincipal Usuario usuario, @PathVariable Long id, @PathVariable String accion) {
        return sistema.accion(usuario, id, accion);
    }

    @GetMapping("/auditoria")
    List<Auditoria> auditoria() {
        return auditoria.ultimos();
    }

    @GetMapping("/usuarios")
    List<Usuario> usuarios() {
        return sistema.usuarios();
    }

    @PostMapping("/usuarios/{id}/activo")
    Usuario activar(@AuthenticationPrincipal Usuario usuario, @PathVariable Long id, @RequestBody Solicitudes.Activar datos) {
        return sistema.activar(usuario, id, datos.activo());
    }
}
