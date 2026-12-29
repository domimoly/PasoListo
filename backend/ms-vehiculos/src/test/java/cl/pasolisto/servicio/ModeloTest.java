package cl.pasolisto.servicio;

import static org.assertj.core.api.Assertions.assertThat;

import cl.pasolisto.dto.Esperas;
import java.time.LocalDate;
import java.util.List;
import org.junit.jupiter.api.Test;

class ModeloTest {

    private static final LocalDate LUNES = LocalDate.of(2026, 12, 28);
    private static final LocalDate DOMINGO = LocalDate.of(2026, 12, 27);

    private final Modelo modelo = new Modelo(List.of(
            new Esperas.Celda(2, 8, 60, 10), new Esperas.Celda(3, 8, 40, 20), new Esperas.Celda(2, 15, 100, 50),
            new Esperas.Celda(1, 8, 100, 60), new Esperas.Celda(1, 3, 2, 200)));

    @Test
    void separaLaSemanaDelFinDeSemana() {
        assertThat(modelo.estimar(LUNES, 8)).isBetween(14.0, 18.0);
        assertThat(modelo.estimar(DOMINGO, 8)).isBetween(56.0, 60.0);
        assertThat(modelo.estimar(LUNES, 15)).isGreaterThan(modelo.estimar(LUNES, 8));
    }

    @Test
    void conPocosCrucesSeAcercaAlPromedioYNoMuestraLaHora() {
        assertThat(modelo.estimar(DOMINGO, 3)).isLessThan(80);
        assertThat(modelo.estimar(LUNES, 4)).isEqualTo(modelo.promedio());
        assertThat(modelo.horas(DOMINGO)).extracting(Esperas.Hora::hora).containsExactly(8);
        assertThat(new Modelo(List.of()).horas(LUNES)).isEmpty();
    }
}
