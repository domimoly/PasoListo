package cl.pasolisto.comun;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import org.junit.jupiter.api.Test;
import org.springframework.security.core.Authentication;

class FirmaTest {

    private static final String CLAVE = "una-clave-larga-solo-para-esta-prueba-0123456789";

    private final Firma firma = new Firma(CLAVE, "ms-prueba");

    @Test
    void elPaseLlevaLosDatosDeLaPersona() {
        Pase p = new Pase("11111111-1", "Andrea Lagos Vera", Rol.PDI, "Chacalluta", false, LocalDate.of(1990, 5, 14));
        Authentication leido = firma.leer(firma.dePase(p));
        assertThat(leido.getPrincipal()).isEqualTo(p);
        assertThat(leido.getAuthorities()).extracting("authority").containsExactly("ROLE_PDI");
    }

    @Test
    void elPermisoDeUnServicioNoEsElDeUnaPersona() {
        assertThat(firma.leer(firma.deServicio()).getAuthorities()).extracting("authority").containsExactly("ROLE_SERVICIO");
    }

    @Test
    void rechazaPasesDeOtraClaveYSesiones() {
        String ajeno = new Firma(CLAVE.toUpperCase(), "ms-prueba").deServicio();
        assertThatThrownBy(() -> firma.leer(ajeno)).isInstanceOf(JwtException.class);
        String sesion = Jwts.builder().setSubject("1-9").claim("uso", "sesion").signWith(Keys.hmacShaKeyFor(CLAVE.getBytes(StandardCharsets.UTF_8))).compact();
        assertThatThrownBy(() -> firma.leer(sesion)).isInstanceOf(JwtException.class);
    }
}
