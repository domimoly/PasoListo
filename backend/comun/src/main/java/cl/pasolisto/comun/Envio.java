package cl.pasolisto.comun;

import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Getter
@NoArgsConstructor
class Envio {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String servicio;
    private String ruta;

    @Convert(converter = CampoCifrado.class)
    @Column(length = 4000)
    private String cuerpo;

    Envio(String servicio, String ruta, String cuerpo) {
        this.servicio = servicio;
        this.ruta = ruta;
        this.cuerpo = cuerpo;
    }
}
