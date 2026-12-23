package cl.pasolisto.seguridad;

import cl.pasolisto.modelo.Usuario;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.Date;
import javax.crypto.SecretKey;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class JwtService {

    private final SecretKey clave;
    private final Duration duracion;

    public JwtService(@Value("${app.jwt.clave}") String clave, @Value("${app.jwt.horas}") long horas) {
        this.clave = Keys.hmacShaKeyFor(clave.getBytes(StandardCharsets.UTF_8));
        this.duracion = Duration.ofHours(horas);
    }

    public String crear(Usuario usuario) {
        Instant ahora = Instant.now();
        return Jwts.builder()
                .setSubject(usuario.getDocumento())
                .claim("rol", usuario.getRol().name())
                .setIssuedAt(Date.from(ahora))
                .setExpiration(Date.from(ahora.plus(duracion)))
                .signWith(clave)
                .compact();
    }

    public Claims leer(String token) {
        return Jwts.parserBuilder().setSigningKey(clave).build().parseClaimsJws(token).getBody();
    }
}
