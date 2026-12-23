package cl.pasolisto.servicio;

import cl.pasolisto.clientes.Cruces;
import cl.pasolisto.clientes.Documentos;
import cl.pasolisto.clientes.Identidad;
import cl.pasolisto.clientes.Notificaciones;
import cl.pasolisto.clientes.Vehiculos;
import cl.pasolisto.comun.Cruce;
import cl.pasolisto.comun.ErrorApi;
import cl.pasolisto.comun.EstadoTransito;
import cl.pasolisto.comun.Validador;
import cl.pasolisto.dto.Informes;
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

    private final Vehiculos vehiculos;
    private final Documentos documentos;
    private final Identidad identidad;
    private final Notificaciones notificaciones;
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
        List<Cruce> recientes = vehiculos.entre(hoy.minusDays(1).toString(), ahora.toString());
        List<Cruce> deHoy = recientes.stream().filter(c -> !c.fecha().isBefore(hoy)).toList();
        long ayer = recientes.stream().filter(c -> c.fecha().isBefore(ahora.minusDays(1))).count();
        Documentos.Pendientes pendientes = documentos.pendientes();
        Vehiculos.EnLinea equipos = vehiculos.dispositivos();
        return new Informes.Resumen(deHoy.size(), ayer, deHoy.stream().filter(c -> c.estado() == EstadoTransito.INSPECCION).count(),
                notificaciones.alertasSinResolver(), pendientes.vehiculos(), pendientes.declaraciones(), equipos.enLinea(), equipos.total(),
                ultimasHoras(recientes, ahora), estados(deHoy.stream().map(Cruce::estado).toList()),
                auditoria.ultimos().stream().limit(7).toList());
    }

    private Double variacion(int total, Informes.Tipo tipo, String paso, LocalDateTime desde, LocalDateTime hasta) {
        LocalDateTime primero = vehiculos.primero();
        int antes = primero != null && primero.isBefore(desde.plusDays(1)) ? cruces(tipo, paso, desde, hasta).size() : 0;
        return antes == 0 ? null : Math.round((total - antes) * 1000.0 / antes) / 10.0;
    }

    private List<Cruce> cruces(Informes.Tipo tipo, String paso, LocalDateTime desde, LocalDateTime hasta) {
        Cruces origen = switch (tipo) {
            case MENORES -> identidad;
            case SAG -> documentos;
            default -> vehiculos;
        };
        return origen.entre(desde.toString(), hasta.toString()).stream()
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

    private static List<Informes.Punto> ultimasHoras(List<Cruce> lista, LocalDateTime ahora) {
        Map<LocalDateTime, Long> cuenta = lista.stream()
                .collect(Collectors.groupingBy(c -> c.fecha().truncatedTo(ChronoUnit.HOURS), Collectors.counting()));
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
