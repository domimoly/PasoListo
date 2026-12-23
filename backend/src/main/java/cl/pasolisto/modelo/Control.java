package cl.pasolisto.modelo;

import cl.pasolisto.seguridad.CampoCifrado;
import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;
import java.time.LocalDateTime;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(indexes = @Index(columnList = "fecha"))
@Getter
@Setter
public class Control {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    private TipoControl tipo;

    private String folio;

    @Convert(converter = CampoCifrado.class)
    @Column(length = 400)
    private String documento;

    @Convert(converter = CampoCifrado.class)
    @Column(length = 400)
    private String nombre;

    @Convert(converter = CampoCifrado.class)
    @Column(length = 400)
    private String acompanante;

    private String movimiento;
    private String paso;
    private boolean aprobado;
    private String detalle;
    private String funcionario;
    private LocalDateTime fecha = LocalDateTime.now();
}
