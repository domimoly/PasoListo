package cl.pasolisto.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public final class Esperas {

    private Esperas() {
    }

    public record Celda(int diaSemana, int hora, long cruces, double promedio) {
    }

    public record Medido(LocalDateTime fecha, int minutos) {
    }

    public record Hora(int hora, int minutos) {
    }

    public record Dia(String paso, LocalDate fecha, List<Hora> horas) {
    }

    public record Precision(String paso, long cruces, double error, double errorPromedio) {
    }
}
