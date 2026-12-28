package cl.pasolisto.servicio;

import cl.pasolisto.comun.Carta;
import java.time.Instant;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Slf4j
@Service
public class Cartero {

    private final JavaMailSender correo;
    private final String desde;
    private final boolean activo;

    public Cartero(JavaMailSender correo, @Value("${spring.mail.host}") String servidor, @Value("${app.correo.desde}") String desde,
                   @Value("${app.demo.activa}") boolean demo) {
        this.correo = correo;
        this.activo = !demo && !servidor.isBlank();
        this.desde = desde;
    }

    public boolean activo() {
        return activo;
    }

    public void enviar(Carta carta) {
        if (!activo) {
            log.warn("No hay un servidor de correo configurado. No se envió: {}", carta.asunto());
            return;
        }
        if (Instant.now().isAfter(carta.vence())) {
            log.warn("Ya venció y no se envió: {}", carta.asunto());
            return;
        }
        SimpleMailMessage m = new SimpleMailMessage();
        m.setFrom(desde);
        m.setTo(carta.correo());
        m.setSubject(carta.asunto());
        m.setText(carta.texto());
        correo.send(m);
    }
}
