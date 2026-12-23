package cl.pasolisto;

import static org.assertj.core.api.Assertions.assertThat;

import cl.pasolisto.servicio.CodigoService;
import org.junit.jupiter.api.Test;

class CodigoServiceTest {
    @Test
    void elCodigoSirveUnaVezYSeBloqueaTrasCincoFallos() {
        CodigoService codigos = new CodigoService();
        String codigo = codigos.crear("entrar", "1-9");
        assertThat(codigos.usar("clave", "1-9", codigo)).isFalse();
        assertThat(codigos.usar("entrar", "1-9", codigo)).isTrue();
        assertThat(codigos.usar("entrar", "1-9", codigo)).isFalse();

        String otro = codigos.crear("entrar", "1-9");
        for (int i = 0; i < 5; i++) codigos.usar("entrar", "1-9", "nada");
        assertThat(codigos.usar("entrar", "1-9", otro)).isFalse();
    }
}
