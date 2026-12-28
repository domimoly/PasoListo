package cl.pasolisto;

import static org.assertj.core.api.Assertions.assertThat;

import cl.pasolisto.servicio.CodigoService;
import java.time.Duration;
import java.time.Instant;
import org.junit.jupiter.api.Test;

class CodigoServiceTest {

    private Instant ahora = Instant.parse("2026-12-28T12:00:00Z");
    private final CodigoService codigos = new CodigoService(() -> ahora);

    private String crear() {
        return codigos.crear("entrar", "1-9").orElseThrow();
    }

    private void pasan(int minutos) {
        ahora = ahora.plus(Duration.ofMinutes(minutos));
    }

    @Test
    void elCodigoSirveUnaVezYVence() {
        String codigo = crear();
        assertThat(codigos.usar("clave", "1-9", codigo)).isFalse();
        assertThat(codigos.usar("entrar", "1-9", codigo)).isTrue();
        assertThat(codigos.usar("entrar", "1-9", codigo)).isFalse();

        String otro = crear();
        pasan(6);
        assertThat(codigos.usar("entrar", "1-9", otro)).isFalse();
    }

    @Test
    void trasCincoFallosHayQueEsperarAunquePidaOtro() {
        String codigo = "";
        for (int i = 0; i < 5; i++) {
            codigo = crear();
            codigos.usar("entrar", "1-9", "nada");
        }
        assertThat(codigos.usar("entrar", "1-9", codigo)).isFalse();
        assertThat(codigos.crear("entrar", "1-9")).isEmpty();
        assertThat(codigos.crear("entrar", "2-7")).isPresent();

        pasan(16);
        assertThat(codigos.usar("entrar", "1-9", crear())).isTrue();
    }

    @Test
    void noSePuedenPedirMasDeCincoCodigosSeguidos() {
        for (int i = 0; i < 5; i++) crear();
        assertThat(codigos.crear("entrar", "1-9")).isEmpty();
        pasan(16);
        assertThat(codigos.crear("entrar", "1-9")).isPresent();
    }
}
