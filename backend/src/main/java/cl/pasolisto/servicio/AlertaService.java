package cl.pasolisto.servicio;

import cl.pasolisto.config.ErrorApi;
import cl.pasolisto.modelo.Alerta;
import cl.pasolisto.modelo.EstadoAlerta;
import cl.pasolisto.modelo.EstadoTramite;
import cl.pasolisto.modelo.NivelAlerta;
import cl.pasolisto.modelo.TipoTramite;
import cl.pasolisto.modelo.Tramite;
import cl.pasolisto.modelo.Usuario;
import cl.pasolisto.repositorio.AlertaRepository;
import cl.pasolisto.repositorio.TramiteRepository;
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

    private final AlertaRepository alertas;
    private final TramiteRepository tramites;
    private final AuditoriaService auditoria;
    private final CorreoService correos;

    public List<Alerta> todas() {
        return alertas.findAllByOrderByCreadaDesc();
    }

    public void revisar(Tramite t) {
        if (t.getTipo() != TipoTramite.SAG || Boolean.TRUE.equals(t.getCertificado())) return;
        Alerta a = new Alerta();
        a.setNivel(RIESGO_ALTO.contains(t.getProducto()) ? NivelAlerta.ALTA : NivelAlerta.MEDIA);
        a.setTitulo(t.getProducto() + " sin certificado");
        a.setDetalle("Se declaró " + t.getCantidad() + " de origen " + t.getPaisOrigen() + " sin certificado sanitario.");
        a.setFolio(t.getFolio());
        a.setPasajero(t.pasajero());
        a.setPaso(t.getPaso());
        alertas.save(a);
        correos.alerta(a);
    }

    public void exigirSupervisor(Tramite t, Usuario inspector) {
        if (!inspector.isSupervisor() && !alertas.findByFolioAndEstado(t.getFolio(), EstadoAlerta.ESCALADA).isEmpty()) {
            throw ErrorApi.invalido("La alerta de este trámite fue escalada. La resuelve el supervisor regional.");
        }
    }

    public void cerrarPorTramite(Tramite t, Usuario inspector, String resolucion) {
        alertas.findByFolioAndEstadoNot(t.getFolio(), EstadoAlerta.RESUELTA).forEach(a -> cerrar(a, inspector, resolucion));
    }

    @Transactional
    public Alerta resolver(Usuario inspector, Long id, String accion) {
        Alerta a = abierta(id);
        if (a.getEstado() == EstadoAlerta.ESCALADA && !inspector.isSupervisor()) {
            throw ErrorApi.invalido("Esta alerta fue escalada. La resuelve el supervisor regional.");
        }
        cerrar(a, inspector, accion);
        if (RETIENEN.contains(accion) && a.getFolio() != null) {
            tramites.findByFolio(a.getFolio()).filter(t -> t.getEstado() == EstadoTramite.PENDIENTE).ifPresent(t -> {
                t.setEstado(EstadoTramite.RECHAZADO);
                t.setMotivo(accion + " del producto: no tenía certificado sanitario.");
                t.setRevisadoPor(inspector.getNombre());
                t.setRevisado(LocalDateTime.now());
                tramites.save(t);
                correos.revisado(t);
            });
        }
        auditoria.anotar(inspector, "Resolvió una alerta", a.getTitulo() + ": " + accion.toLowerCase());
        return a;
    }

    public Alerta escalar(Usuario inspector, Long id) {
        Alerta a = abierta(id);
        if (a.getEstado() == EstadoAlerta.ESCALADA) throw ErrorApi.invalido("Esta alerta ya fue escalada.");
        a.setEstado(EstadoAlerta.ESCALADA);
        auditoria.anotar(inspector, "Escaló una alerta", a.getTitulo());
        return alertas.save(a);
    }

    private Alerta abierta(Long id) {
        Alerta a = alertas.findById(id).orElseThrow(() -> ErrorApi.noExiste("La alerta no existe."));
        if (a.getEstado() == EstadoAlerta.RESUELTA) throw ErrorApi.invalido("Esta alerta ya fue resuelta.");
        return a;
    }

    private void cerrar(Alerta a, Usuario inspector, String resolucion) {
        a.setEstado(EstadoAlerta.RESUELTA);
        a.setResolucion(resolucion);
        a.setResueltaPor(inspector.getNombre());
        a.setResuelta(LocalDateTime.now());
        alertas.save(a);
    }
}
