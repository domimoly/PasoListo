package cl.pasolisto.servicio;

import cl.pasolisto.dto.Esperas;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.IntStream;

final class Modelo {

    // Con pocos cruces en una hora, la estimación se acerca al promedio del paso
    private static final double PESO = 10;
    private static final int MIN_CRUCES = 5;

    private final long[][] cruces = new long[2][24];
    private final double[][] minutos = new double[2][24];
    private final double promedio;

    // diaSemana viene de la base: 1 es domingo y 7 es sábado
    Modelo(List<Esperas.Celda> celdas) {
        for (Esperas.Celda c : celdas) {
            int tipo = c.diaSemana() == 1 || c.diaSemana() == 7 ? 1 : 0;
            cruces[tipo][c.hora()] += c.cruces();
            minutos[tipo][c.hora()] += c.promedio() * c.cruces();
        }
        long total = celdas.stream().mapToLong(Esperas.Celda::cruces).sum();
        promedio = total == 0 ? 0 : celdas.stream().mapToDouble(c -> c.promedio() * c.cruces()).sum() / total;
    }

    double promedio() {
        return promedio;
    }

    double estimar(LocalDate dia, int hora) {
        int tipo = tipo(dia);
        return (minutos[tipo][hora] + PESO * promedio) / (cruces[tipo][hora] + PESO);
    }

    List<Esperas.Hora> horas(LocalDate dia) {
        return IntStream.range(0, 24).filter(h -> cruces[tipo(dia)][h] >= MIN_CRUCES)
                .mapToObj(h -> new Esperas.Hora(h, (int) Math.round(estimar(dia, h)))).toList();
    }

    private static int tipo(LocalDate dia) {
        return dia.getDayOfWeek() == DayOfWeek.SATURDAY || dia.getDayOfWeek() == DayOfWeek.SUNDAY ? 1 : 0;
    }
}
