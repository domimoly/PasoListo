package cl.pasolisto.comun;

import java.time.LocalDateTime;

public record Mensaje(String destino, String asunto, String texto, String enlace, LocalDateTime fecha) {

    public static final String CASILLA_SAG = "SAG";

    public static Mensaje para(String destino, String asunto, String texto, String enlace) {
        return new Mensaje(destino, asunto, texto, enlace, LocalDateTime.now());
    }
}
