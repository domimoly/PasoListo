package cl.pasolisto.dto;

import java.time.LocalDateTime;

public record Riesgo(String folio, String producto, String cantidad, String origen, String pasajero, String paso, LocalDateTime fecha) {
}
