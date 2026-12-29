package cl.pasolisto.servicio;

import cl.pasolisto.comun.Auditor;
import cl.pasolisto.comun.Buzon;
import cl.pasolisto.comun.ErrorApi;
import cl.pasolisto.comun.Mensaje;
import cl.pasolisto.comun.Olvido;
import cl.pasolisto.comun.Partes;
import cl.pasolisto.comun.Pase;
import cl.pasolisto.dto.Novedades;
import cl.pasolisto.dto.Riesgo;
import cl.pasolisto.modelo.Alerta;
import cl.pasolisto.modelo.EstadoAlerta;
import cl.pasolisto.modelo.NivelAlerta;
import cl.pasolisto.repositorio.AlertaRepository;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AlertaService {

    private static final Set<String> RIESGO_ALTO = Set.of("Frutas", "Carnes", "Semillas o plantas", "Miel", "Ave");
    private static final Set<String> RETIENEN = Set.of("Decomiso", "Destrucción");

    private record Retencion(String accion, String inspector) {
    }

    private final AlertaRepository alertas;
    private final CorreoService correos;
    private final Auditor auditor;
    private final Buzon buzon;

    public List<Alerta> todas(int pagina) {
        return alertas.pendientesPrimero(Partes.de(pagina));
    }

    public Novedades novedades() {
        return new Novedades(alertas.countByEstado(EstadoAlerta.ABIERTA), sinResolver(), alertas.ultima());
    }

    public long sinResolver() {
        return alertas.countByEstadoNot(EstadoAlerta.RESUELTA);
    }

    public boolean escalada(String folio) {
        return alertas.existsByFolioAndEstado(folio, EstadoAlerta.ESCALADA);
    }

    @Transactional
    public void crear(Riesgo r) {
        if (alertas.existsByFolio(r.folio())) return;
        Alerta a = new Alerta();
        a.setNivel(RIESGO_ALTO.contains(r.producto()) ? NivelAlerta.ALTA : NivelAlerta.MEDIA);
        a.setTitulo(r.producto() + " sin certificado");
        a.setDetalle("Se declaró " + r.cantidad() + " de origen " + r.origen() + " sin certificado sanitario.");
        a.setFolio(r.folio());
        a.setPasajero(r.pasajero());
        a.setPaso(r.paso());
        a.setCreada(r.fecha());
        alertas.save(a);
        correos.entregar(new Mensaje(Mensaje.CASILLA_SAG, null, "Alerta: " + a.getTitulo(), a.getDetalle() + " Folio " + a.getFolio() + ", " + a.getPaso() + ".",
                "/sag/alertas", r.fecha()));
    }

    public void cerrarPorTramite(String folio, String quien, String resolucion) {
        alertas.findByFolioAndEstadoNot(folio, EstadoAlerta.RESUELTA).forEach(a -> cerrar(a, quien, resolucion));
    }

    @Transactional
    public void olvidar(List<String> folios) {
        alertas.findByFolioIn(folios).forEach(a -> a.setPasajero(Olvido.NOMBRE));
        correos.olvidarDeclaraciones(folios);
    }

    @Transactional
    public Alerta resolver(Pase inspector, Long id, String accion) {
        Alerta a = abierta(id);
        if (a.getEstado() == EstadoAlerta.ESCALADA && !inspector.supervisor()) {
            throw ErrorApi.invalido("Esta alerta fue escalada. La resuelve el supervisor regional.");
        }
        cerrar(a, inspector.nombre(), accion);
        if (RETIENEN.contains(accion)) buzon.enviar("ms-documentos", "/tramites/" + a.getFolio() + "/retener", new Retencion(accion, inspector.nombre()));
        auditor.anotar(inspector, "Resolvió una alerta", a.getTitulo() + ": " + accion.toLowerCase());
        return a;
    }

    public Alerta escalar(Pase inspector, Long id) {
        Alerta a = abierta(id);
        if (a.getEstado() == EstadoAlerta.ESCALADA) throw ErrorApi.invalido("Esta alerta ya fue escalada.");
        a.setEstado(EstadoAlerta.ESCALADA);
        auditor.anotar(inspector, "Escaló una alerta", a.getTitulo());
        return alertas.save(a);
    }

    private Alerta abierta(Long id) {
        Alerta a = alertas.findById(id).orElseThrow(() -> ErrorApi.noExiste("La alerta no existe."));
        if (a.getEstado() == EstadoAlerta.RESUELTA) throw ErrorApi.invalido("Esta alerta ya fue resuelta.");
        return a;
    }

    private void cerrar(Alerta a, String quien, String resolucion) {
        a.setEstado(EstadoAlerta.RESUELTA);
        a.setResolucion(resolucion);
        a.setResueltaPor(quien);
        a.setResuelta(LocalDateTime.now());
        alertas.save(a);
    }
}
