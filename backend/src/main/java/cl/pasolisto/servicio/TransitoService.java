package cl.pasolisto.servicio;

import cl.pasolisto.config.ErrorApi;
import cl.pasolisto.dto.Informes;
import cl.pasolisto.dto.Solicitudes;
import cl.pasolisto.modelo.EstadoTransito;
import cl.pasolisto.modelo.Evento;
import cl.pasolisto.modelo.Transito;
import cl.pasolisto.modelo.Usuario;
import cl.pasolisto.repositorio.TransitoRepository;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class TransitoService {

    private static final int POR_PAGINA = 12;

    private final TransitoRepository transitos;
    private final AuditoriaService auditoria;

    public Informes.Pagina<Transito> buscar(String paso, EstadoTransito estado, String texto, int pagina) {
        String filtro = Validador.vacio(texto) ? null : "%" + texto.trim().toLowerCase(Locale.ROOT) + "%";
        Page<Transito> p = transitos.buscar(Validador.vacio(paso) ? null : paso, estado, filtro,
                PageRequest.of(Math.max(pagina, 0), POR_PAGINA));
        return new Informes.Pagina<>(p.getContent(), p.getTotalElements(), p.getNumber(), p.getTotalPages());
    }

    @Transactional(readOnly = true)
    public Informes.Detalle detalle(Long id) {
        Transito t = existente(id);
        var eventos = t.getEventos().stream()
                .sorted(Comparator.comparing(Evento::getHora).reversed()).toList();
        return new Informes.Detalle(t, eventos);
    }

    @Transactional
    public Informes.Detalle registrar(Usuario admin, Solicitudes.NuevoTransito datos) {
        String patente = TramiteService.limpiarPatente(datos.patente());
        if (!Validador.patente(null, patente)) throw ErrorApi.campos(Map.of("patente", "La patente tiene entre 5 y 8 letras o números."));
        LocalDateTime ahora = LocalDateTime.now();
        Transito t = new Transito();
        t.setPatente(patente);
        t.setConductor(datos.conductor().trim());
        t.setTransportista(datos.transportista().trim());
        t.setPaso(datos.paso());
        t.setCarga(datos.carga().trim());
        t.setToneladas(datos.toneladas());
        t.setSentido(datos.sentido());
        t.setTipo("Camión");
        t.setPersonas(1);
        t.setFecha(ahora);
        t.setEstado(EstadoTransito.EN_TRANSITO);
        t.agregar(ahora, "Ingreso a la fila", datos.paso() + ", registrado por " + admin.getNombre() + ".", false);
        transitos.save(t);
        t.setManifiesto("PL-%d-%05d".formatted(ahora.getYear(), t.getId()));
        auditoria.anotar(admin, "Registró un tránsito", t.getManifiesto());
        return detalle(t.getId());
    }

    public List<Transito> enInspeccion() {
        return transitos.findTop20ByEstadoOrderByFechaDesc(EstadoTransito.INSPECCION);
    }

    @Transactional(readOnly = true)
    public Optional<Informes.Detalle> porManifiesto(String manifiesto) {
        return transitos.findFirstByManifiesto(manifiesto).map(t -> detalle(t.getId()));
    }

    @Transactional(readOnly = true)
    public Optional<Informes.Detalle> abierto(String patente) {
        return transitos.findFirstByPatenteAndEstadoInOrderByFechaDesc(patente, List.of(EstadoTransito.EN_TRANSITO, EstadoTransito.INSPECCION))
                .map(t -> detalle(t.getId()));
    }

    @Transactional
    public Informes.Detalle cambiar(Usuario quien, Long id, EstadoTransito estado) {
        Transito t = existente(id);
        if (t.getEstado() == EstadoTransito.APROBADO || t.getEstado() == EstadoTransito.RECHAZADO) {
            throw ErrorApi.invalido("Este tránsito ya terminó.");
        }
        LocalDateTime ahora = LocalDateTime.now();
        t.setEstado(estado);
        if (estado == EstadoTransito.APROBADO || estado == EstadoTransito.RECHAZADO) {
            t.setMinutos((int) Duration.between(t.getFecha(), ahora).toMinutes());
        }
        String titulo = switch (estado) {
            case APROBADO -> "Salida autorizada";
            case RECHAZADO -> "Cruce rechazado";
            case INSPECCION -> "Enviado a inspección";
            case EN_TRANSITO -> "Vuelve a la fila";
        };
        t.agregar(ahora, titulo, "Registrado por " + quien.getNombre() + ".", estado == EstadoTransito.RECHAZADO);
        transitos.saveAndFlush(t);
        auditoria.anotar(quien, titulo, t.getManifiesto());
        return detalle(id);
    }

    private Transito existente(Long id) {
        return transitos.findById(id).orElseThrow(() -> ErrorApi.noExiste("Ese tránsito no existe."));
    }
}
