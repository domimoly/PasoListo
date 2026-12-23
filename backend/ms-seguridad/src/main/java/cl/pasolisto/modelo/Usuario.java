package cl.pasolisto.modelo;

import cl.pasolisto.comun.CampoCifrado;
import cl.pasolisto.comun.Pase;
import cl.pasolisto.comun.Rol;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import lombok.Getter;
import lombok.Setter;

@Entity
@Getter
@Setter
public class Usuario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 20)
    private String documento;

    @Convert(converter = CampoCifrado.class)
    @Column(nullable = false, length = 400)
    private String nombre;

    @Convert(converter = CampoCifrado.class)
    @Column(nullable = false, length = 400)
    private String correo;

    @Column(length = 40)
    private String nacionalidad;

    private LocalDate nacimiento;

    @JsonIgnore
    @Column(nullable = false)
    private String clave;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Rol rol;

    @Column(length = 40)
    private String paso;

    private boolean supervisor;

    private boolean activo = true;

    @JsonIgnore
    private Instant claveCambiada;

    private LocalDateTime accesoAnterior;

    @JsonIgnore
    private LocalDateTime ultimoAcceso;

    private LocalDateTime creado = LocalDateTime.now();

    public Pase pase() {
        return new Pase(documento, nombre, rol, paso, supervisor, nacimiento);
    }
}
