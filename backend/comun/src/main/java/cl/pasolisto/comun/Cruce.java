package cl.pasolisto.comun;

import java.time.LocalDateTime;

public record Cruce(LocalDateTime fecha, String paso, boolean ingreso, int personas, EstadoTransito estado, Integer minutos, double toneladas) {
}
