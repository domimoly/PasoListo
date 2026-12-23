package cl.pasolisto.comun;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtBuilder;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.util.Date;
import java.util.List;
import javax.crypto.SecretKey;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.stereotype.Component;

@Component
public class Firma {

    private static final Duration VIGENCIA = Duration.ofMinutes(1);

    private final SecretKey clave;
    private final String servicio;

    public Firma(@Value("${app.jwt.clave}") String clave, @Value("${spring.application.name}") String servicio) {
        this.clave = Keys.hmacShaKeyFor(clave.getBytes(StandardCharsets.UTF_8));
        this.servicio = servicio;
    }

    public String deServicio() {
        return firmar(Jwts.builder().setSubject(servicio).claim("uso", "servicio"));
    }

    public String dePase(Pase p) {
        return firmar(Jwts.builder().setSubject(p.documento()).claim("uso", "pase").claim("nombre", p.nombre()).claim("rol", p.rol().name())
                .claim("paso", p.paso()).claim("supervisor", p.supervisor())
                .claim("nacimiento", p.nacimiento() == null ? null : p.nacimiento().toString()));
    }

    Authentication leer(String token) {
        Claims c = Jwts.parserBuilder().setSigningKey(clave).build().parseClaimsJws(token).getBody();
        String uso = c.get("uso", String.class);
        if ("servicio".equals(uso)) return autenticado(c.getSubject(), "SERVICIO");
        if (!"pase".equals(uso)) throw new JwtException("No es un pase interno");
        String nacimiento = c.get("nacimiento", String.class);
        Pase p = new Pase(c.getSubject(), c.get("nombre", String.class), Rol.valueOf(c.get("rol", String.class)), c.get("paso", String.class),
                c.get("supervisor", Boolean.class), nacimiento == null ? null : LocalDate.parse(nacimiento));
        return autenticado(p, p.rol().name());
    }

    private String firmar(JwtBuilder token) {
        Instant ahora = Instant.now();
        return token.setIssuedAt(Date.from(ahora)).setExpiration(Date.from(ahora.plus(VIGENCIA))).signWith(clave).compact();
    }

    private static Authentication autenticado(Object quien, String rol) {
        return new UsernamePasswordAuthenticationToken(quien, null, List.of(new SimpleGrantedAuthority("ROLE_" + rol)));
    }
}
