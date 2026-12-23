package cl.pasolisto.modelo;

import cl.pasolisto.seguridad.CampoCifrado;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;
import java.time.LocalDateTime;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(indexes = @Index(columnList = "destino"))
@Getter
@Setter
public class Correo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonIgnore
    @Column(nullable = false, length = 20)
    private String destino;

    @Convert(converter = CampoCifrado.class)
    @Column(length = 400)
    private String para;

    private String asunto;

    @Convert(converter = CampoCifrado.class)
    @Column(length = 2000)
    private String texto;

    private String enlace;
    private LocalDateTime fecha = LocalDateTime.now();
}
