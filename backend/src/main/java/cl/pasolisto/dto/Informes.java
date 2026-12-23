package cl.pasolisto.dto;

import cl.pasolisto.modelo.Auditoria;
import cl.pasolisto.modelo.EstadoTransito;
import cl.pasolisto.modelo.Evento;
import cl.pasolisto.modelo.Tramite;
import cl.pasolisto.modelo.Transito;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public final class Informes {

    private Informes() {
    }

    public enum Tipo { TODO, INGRESOS, SALIDAS, MENORES, SAG }

    public record Punto(String etiqueta, long total) {
    }

    public record Tramo(String etiqueta, long ingresos, long salidas, long personas) {
    }

    public record Paso(String nombre, long total, long ingresos, long salidas, int minutos, double aprobados) {
    }

    public record Reporte(Tipo tipo, LocalDateTime desde, LocalDateTime hasta, boolean porHora, long total, long ingresos, long salidas,
                          long personas, double aprobados, int minutos, double toneladas, Double variacion, String mayor,
                          List<Tramo> serie, List<Paso> pasos, Map<EstadoTransito, Long> estados) {
    }

    public record Resumen(long transitosHoy, long transitosAyer, long enInspeccion, long alertas, long vehiculosPendientes,
                          long declaracionesPendientes, long dispositivosEnLinea, long dispositivos,
                          List<Punto> horas, Map<EstadoTransito, Long> estados, List<Auditoria> actividad) {
    }

    public record Detalle(Transito transito, List<Evento> eventos) {
    }

    public record Turno(long controles, long conAlerta, long enInspeccion) {
    }

    public record Revision(String nombre, boolean bien, String detalle) {
    }

    public record Hallado(Tramite tramite, List<Revision> revisiones, Detalle transito) {
    }

    public record Pagina<T>(List<T> filas, long total, int pagina, int paginas) {
    }

    public record Infraestructura(double cpu, double memoria, long memoriaUsada, long memoriaTotal, double disco,
                                  double latencia, String base, int conexiones, int maximoConexiones, long minutosActivo,
                                  int hilos, List<String> registro) {
    }
}
