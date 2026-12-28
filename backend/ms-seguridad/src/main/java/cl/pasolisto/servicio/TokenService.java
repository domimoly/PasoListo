package cl.pasolisto.servicio;

import cl.pasolisto.comun.Tokens;
import cl.pasolisto.modelo.Usuario;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.Date;
import java.util.UUID;
import javax.crypto.SecretKey;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class TokenService {

    private final SecretKey clave;
    private final Duration duracion;

    public TokenService(@Value("${app.jwt.clave}") String clave, @Value("${app.jwt.horas}") long horas) {
        this.clave = Keys.hmacShaKeyFor(clave.getBytes(StandardCharsets.UTF_8));
        this.duracion = Duration.ofHours(horas);
    }

    public String crear(Usuario usuario) {
        Instant ahora = Instant.now();
        return Jwts.builder()
                .setId(UUID.randomUUID().toString())
                .setSubject(usuario.getDocumento())
                .claim("uso", "sesion")
                .setIssuedAt(Date.from(ahora))
                .setExpiration(Date.from(ahora.plus(duracion)))
                .signWith(clave)
                .compact();
    }

    public Claims leer(String token) {
        return Tokens.lector(clave).require("uso", "sesion").build().parseClaimsJws(token).getBody();
    }
}
