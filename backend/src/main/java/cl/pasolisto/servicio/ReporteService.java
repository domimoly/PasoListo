package cl.pasolisto.servicio;

import cl.pasolisto.config.ErrorApi;
import cl.pasolisto.dto.Informes;
import cl.pasolisto.modelo.EstadoAlerta;
import cl.pasolisto.modelo.EstadoDispositivo;
import cl.pasolisto.modelo.EstadoTramite;
import cl.pasolisto.modelo.EstadoTransito;
import cl.pasolisto.modelo.Sentido;
import cl.pasolisto.modelo.TipoControl;
import cl.pasolisto.modelo.TipoTramite;
import cl.pasolisto.modelo.Transito;
import cl.pasolisto.repositorio.AlertaRepository;
import cl.pasolisto.repositorio.ControlRepository;
import cl.pasolisto.repositorio.DispositivoRepository;
import cl.pasolisto.repositorio.TramiteRepository;
import cl.pasolisto.repositorio.TransitoRepository;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.EnumMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.function.Function;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ReporteService {

    private static final DateTimeFormatter DIA = DateTimeFormatter.ofPattern("d MMM", Locale.forLanguageTag("es-CL"));
    private static final int MAX_DIAS = 92;

    private record Cruce(LocalDateTime fecha, String paso, boolean ingreso, int personas, EstadoTransito estado, Integer minutos, double toneladas) {
    }

    private final TransitoRepository transitos;
    private final TramiteRepository tramites;
    private final ControlRepository controles;
    private final AlertaRepository alertas;
    private final DispositivoRepository dispositivos;
    private final AuditoriaService auditoria;

    public Informes.Reporte reporte(Informes.Tipo tipo, LocalDate primero, LocalDate ultimo, String paso) {
        LocalDateTime ahora = LocalDateTime.now();
        if (ultimo.isAfter(ahora.toLocalDate())) throw ErrorApi.campos(Map.of("hasta", "La fecha final no puede ser futura."));
        if (primero.isAfter(ultimo)) throw ErrorApi.campos(Map.of("hasta", "La fecha final debe ser igual o posterior a la inicial."));
        if (ChronoUnit.DAYS.between(primero, ultimo) >= MAX_DIAS) throw ErrorApi.campos(Map.of("desde", "Elija un período de " + MAX_DIAS + " días o menos."));

        boolean porHora = primero.equals(ultimo);
        LocalDateTime desde = primero.atStartOfDay();
        LocalDateTime cierre = ultimo.plusDays(1).atStartOfDay();
        LocalDateTime hasta = cierre.isAfter(ahora) ? ahora : cierre.minusNanos(1);
        long dias = ChronoUnit.DAYS.between(primero, ultimo) + 1;
        List<Cruce> lista = cruces(tipo, paso, desde, hasta);
        Double variacion = variacion(lista.size(), tipo, paso, desde.minusDays(dias), hasta.minusDays(dias));

        List<Informes.Tramo> serie = porHora
                ? tramos(lista, 24, i -> desde.plusHours(i), c -> c.fecha().truncatedTo(ChronoUnit.HOURS), h -> "%02d:00".formatted(h.getHour()))
                : tramos(lista, (int) dias, i -> desde.plusDays(i), c -> c.fecha().truncatedTo(ChronoUnit.DAYS), DIA::format);
        String mayor = serie.stream().max(Comparator.comparingLong(t -> t.ingresos() + t.salidas()))
                .filter(t -> t.ingresos() + t.salidas() > 0).map(Informes.Tramo::etiqueta).orElse(null);
        List<Informes.Paso> pasos = lista.stream().filter(c -> c.paso() != null).collect(Collectors.groupingBy(Cruce::paso)).entrySet().stream()
                .map(e -> new Informes.Paso(e.getKey(), e.getValue().size(), ingresos(e.getValue()), e.getValue().size() - ingresos(e.getValue()),
                        minutos(e.getValue()), aprobados(e.getValue())))
                .sorted(Comparator.comparingLong(Informes.Paso::total).reversed()).toList();
        double toneladas = lista.stream().mapToDouble(Cruce::toneladas).sum();

        return new Informes.Reporte(tipo, desde, hasta, porHora, lista.size(), ingresos(lista), lista.size() - ingresos(lista),
                lista.stream().mapToLong(Cruce::personas).sum(), aprobados(lista), minutos(lista), Math.round(toneladas * 10) / 10.0,
                variacion, mayor, serie, pasos, estados(lista.stream().map(Cruce::estado).toList()));
    }

    public Informes.Resumen resumen() {
        LocalDateTime ahora = LocalDateTime.now();
        LocalDateTime hoy = ahora.toLocalDate().atStartOfDay();
        List<Transito> recientes = transitos.findByFechaBetween(hoy.minusDays(1), ahora);
        List<Transito> deHoy = recientes.stream().filter(t -> !t.getFecha().isBefore(hoy)).toList();
        long ayer = recientes.stream().filter(t -> t.getFecha().isBefore(ahora.minusDays(1))).count();
        var equipos = dispositivos.findAll();
        return new Informes.Resumen(deHoy.size(), ayer,
                deHoy.stream().filter(t -> t.getEstado() == EstadoTransito.INSPECCION).count(),
                alertas.countByEstadoNot(EstadoAlerta.RESUELTA),
                tramites.countByTipoAndEstado(TipoTramite.VEHICULO, EstadoTramite.PENDIENTE),
                tramites.countByTipoAndEstado(TipoTramite.SAG, EstadoTramite.PENDIENTE),
                equipos.stream().filter(d -> d.getEstado() != EstadoDispositivo.SIN_RESPUESTA).count(), equipos.size(),
                ultimasHoras(recientes, ahora), estados(deHoy.stream().map(Transito::getEstado).toList()),
                auditoria.ultimos().stream().limit(7).toList());
    }

    private Double variacion(int total, Informes.Tipo tipo, String paso, LocalDateTime desde, LocalDateTime hasta) {
        boolean hayHistoria = transitos.findFirstByOrderByFechaAsc().filter(t -> t.getFecha().isBefore(desde.plusDays(1))).isPresent();
        int antes = hayHistoria ? cruces(tipo, paso, desde, hasta).size() : 0;
        return antes == 0 ? null : Math.round((total - antes) * 1000.0 / antes) / 10.0;
    }

    private List<Cruce> cruces(Informes.Tipo tipo, String paso, LocalDateTime desde, LocalDateTime hasta) {
        List<Cruce> lista = switch (tipo) {
            case MENORES -> controles.findByTipoAndFechaBetween(TipoControl.MENOR, desde, hasta).stream()
                    .map(c -> new Cruce(c.getFecha(), c.getPaso(), !"Salida del país".equals(c.getMovimiento()), 1,
                            c.isAprobado() ? EstadoTransito.APROBADO : EstadoTransito.RECHAZADO, null, 0)).toList();
            case SAG -> tramites.findByTipoAndEstadoNotAndCreadoBetween(TipoTramite.SAG, EstadoTramite.BORRADOR, desde, hasta).stream()
                    .map(t -> new Cruce(t.getCreado(), t.getPaso(), true, 1, switch (t.getEstado()) {
                        case APROBADO -> EstadoTransito.APROBADO;
                        case RECHAZADO -> EstadoTransito.RECHAZADO;
                        default -> EstadoTransito.INSPECCION;
                    }, null, 0)).toList();
            default -> transitos.findByFechaBetween(desde, hasta).stream()
                    .map(t -> new Cruce(t.getFecha(), t.getPaso(), t.getSentido() == Sentido.INGRESO, t.getPersonas(), t.getEstado(), t.getMinutos(),
                            t.getToneladas() == null ? 0 : t.getToneladas().doubleValue())).toList();
        };
        return lista.stream()
                .filter(c -> Validador.vacio(paso) || paso.equals(c.paso()))
                .filter(c -> tipo != Informes.Tipo.INGRESOS || c.ingreso())
                .filter(c -> tipo != Informes.Tipo.SALIDAS || !c.ingreso()).toList();
    }

    private static List<Informes.Tramo> tramos(List<Cruce> lista, int cantidad, Function<Integer, LocalDateTime> inicio,
                                               Function<Cruce, LocalDateTime> grupo, Function<LocalDateTime, String> etiqueta) {
        Map<LocalDateTime, List<Cruce>> grupos = lista.stream().collect(Collectors.groupingBy(grupo));
        List<Informes.Tramo> serie = new ArrayList<>();
        for (int i = 0; i < cantidad; i++) {
            LocalDateTime a = inicio.apply(i);
            List<Cruce> suyos = grupos.getOrDefault(a, List.of());
            long entran = ingresos(suyos);
            serie.add(new Informes.Tramo(etiqueta.apply(a), entran, suyos.size() - entran, suyos.stream().mapToLong(Cruce::personas).sum()));
        }
        return serie;
    }

    private static List<Informes.Punto> ultimasHoras(List<Transito> lista, LocalDateTime ahora) {
        Map<LocalDateTime, Long> cuenta = lista.stream()
                .collect(Collectors.groupingBy(t -> t.getFecha().truncatedTo(ChronoUnit.HOURS), Collectors.counting()));
        List<Informes.Punto> serie = new ArrayList<>();
        for (int i = 11; i >= 0; i--) {
            LocalDateTime hora = ahora.minusHours(i).truncatedTo(ChronoUnit.HOURS);
            serie.add(new Informes.Punto("%02d:00".formatted(hora.getHour()), cuenta.getOrDefault(hora, 0L)));
        }
        return serie;
    }

    private static Map<EstadoTransito, Long> estados(List<EstadoTransito> lista) {
        Map<EstadoTransito, Long> mapa = new EnumMap<>(EstadoTransito.class);
        for (EstadoTransito e : EstadoTransito.values()) mapa.put(e, lista.stream().filter(x -> x == e).count());
        return mapa;
    }

    private static long ingresos(List<Cruce> lista) {
        return lista.stream().filter(Cruce::ingreso).count();
    }

    private static double aprobados(List<Cruce> lista) {
        long si = lista.stream().filter(c -> c.estado() == EstadoTransito.APROBADO).count();
        long no = lista.stream().filter(c -> c.estado() == EstadoTransito.RECHAZADO).count();
        return si + no == 0 ? 0 : Math.round(si * 1000.0 / (si + no)) / 10.0;
    }

    private static int minutos(List<Cruce> lista) {
        return (int) Math.round(lista.stream().map(Cruce::minutos).filter(Objects::nonNull).mapToInt(Integer::intValue).average().orElse(0));
    }
}
