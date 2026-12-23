package cl.pasolisto.modelo;

import cl.pasolisto.comun.CampoCifrado;
import cl.pasolisto.comun.Rol;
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
public class Auditoria {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private LocalDateTime fecha = LocalDateTime.now();

    @Convert(converter = CampoCifrado.class)
    @Column(length = 400)
    private String nombre;

    @Enumerated(EnumType.STRING)
    private Rol rol;

    private String accion;
    private String detalle;
    private String ip;
    private boolean atencion;
}
