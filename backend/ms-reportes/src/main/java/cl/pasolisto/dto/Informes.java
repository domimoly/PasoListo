package cl.pasolisto.dto;

import cl.pasolisto.comun.EstadoServicio;
import cl.pasolisto.comun.EstadoTransito;
import cl.pasolisto.modelo.Auditoria;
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

    public record Servicio(String id, String nombre, EstadoServicio estado) {
    }

    public record Infraestructura(double cpu, double memoria, long memoriaUsada, long memoriaTotal, double disco, String base, List<Servicio> servicios) {
    }
}
