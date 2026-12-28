package cl.pasolisto.comun;

import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import java.time.Duration;
import java.time.Instant;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Getter
@NoArgsConstructor
class Envio {

    private static final int MAX_ESPERA = 3600;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String servicio;
    private String ruta;

    @Convert(converter = CampoCifrado.class)
    @Column(length = 4000)
    private String cuerpo;

    private int intentos;
    private Instant proximo;

    Envio(String servicio, String ruta, String cuerpo) {
        this.servicio = servicio;
        this.ruta = ruta;
        this.cuerpo = cuerpo;
    }

    void aplazar() {
        intentos++;
        proximo = Instant.now().plus(Duration.ofSeconds(Math.min(MAX_ESPERA, 3L << Math.min(intentos, 11))));
    }
}
