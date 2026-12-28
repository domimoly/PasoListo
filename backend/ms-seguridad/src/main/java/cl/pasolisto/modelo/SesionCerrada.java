package cl.pasolisto.modelo;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import java.time.Instant;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Getter
@NoArgsConstructor
@AllArgsConstructor
public class SesionCerrada {

    @Id
    @Column(length = 36)
    private String id;

    @Column(nullable = false)
    private Instant vence;
}
