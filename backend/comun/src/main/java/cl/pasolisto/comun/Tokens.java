package cl.pasolisto.comun;

import io.jsonwebtoken.JwtParserBuilder;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.UnsupportedJwtException;
import javax.crypto.SecretKey;

public final class Tokens {

    private Tokens() {
    }

    // jjwt descomprime antes de revisar la firma: un token chico podría ocupar toda la memoria (CVE-2026-142242)
    public static JwtParserBuilder lector(SecretKey clave) {
        return Jwts.parserBuilder().setSigningKey(clave).setCompressionCodecResolver(cabecera -> {
            if (cabecera.getCompressionAlgorithm() != null) throw new UnsupportedJwtException("No se aceptan tokens comprimidos");
            return null;
        });
    }
}
