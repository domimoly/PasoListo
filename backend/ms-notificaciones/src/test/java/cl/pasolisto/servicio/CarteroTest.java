package cl.pasolisto.servicio;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;

import cl.pasolisto.comun.Carta;
import java.time.Instant;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;

class CarteroTest {

    private final JavaMailSender correo = mock(JavaMailSender.class);

    private Cartero cartero(String servidor, boolean demo) {
        return new Cartero(correo, servidor, "avisos@pasolisto.test", demo);
    }

    private static Carta carta(int segundos) {
        return new Carta("camila@pasolisto.test", "Su código de PasoListo", "Su código es 123456.", Instant.now().plusSeconds(segundos));
    }

    @Test
    void enviaDesdeElCorreoConfigurado() {
        cartero("smtp.pasolisto.test", false).enviar(carta(60));
        ArgumentCaptor<SimpleMailMessage> enviado = ArgumentCaptor.forClass(SimpleMailMessage.class);
        verify(correo).send(enviado.capture());
        assertThat(enviado.getValue().getTo()).containsExactly("camila@pasolisto.test");
        assertThat(enviado.getValue().getFrom()).isEqualTo("avisos@pasolisto.test");
        assertThat(enviado.getValue().getText()).contains("123456");
    }

    @Test
    void noMandaCodigosVencidosNiCorreosDeLaDemostracion() {
        cartero("smtp.pasolisto.test", false).enviar(carta(-1));
        cartero("smtp.pasolisto.test", true).enviar(carta(60));
        cartero("", false).enviar(carta(60));
        verify(correo, never()).send(any(SimpleMailMessage.class));
    }
}
