package cl.pasolisto.dto;

import java.time.LocalDateTime;

public record Turno(long porRevisar, String ultima, LocalDateTime enviada) {
}
