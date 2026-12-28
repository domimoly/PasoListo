package cl.pasolisto.servicio;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Duration;
import java.time.Instant;
import org.junit.jupiter.api.Test;

class BloqueoTest {

    private Instant ahora = Instant.parse("2026-12-28T12:00:00Z");
    private final Bloqueo bloqueo = new Bloqueo(() -> ahora);

    private void fallar(String documento, int veces) {
        for (int i = 0; i < veces; i++) bloqueo.anotar(documento);
    }

    @Test
    void bloqueaCincoMinutosTrasCincoFallos() {
        fallar("1-9", 4);
        assertThat(bloqueo.activo("1-9")).isFalse();
        fallar("1-9", 1);
        assertThat(bloqueo.activo("1-9")).isTrue();
        assertThat(bloqueo.activo("2-7")).isFalse();
        ahora = ahora.plus(Duration.ofMinutes(5));
        assertThat(bloqueo.activo("1-9")).isFalse();
    }

    @Test
    void probarMuchosDocumentosNoLlenaLaMemoria() {
        fallar("viejo", 5);
        fallar("reciente", 4);
        for (int i = 0; i < Bloqueo.MAX_CUENTAS - 1; i++) bloqueo.anotar("inventado" + i);
        fallar("reciente", 1);
        assertThat(bloqueo.activo("viejo")).isFalse();
        assertThat(bloqueo.activo("reciente")).isTrue();
    }
}
