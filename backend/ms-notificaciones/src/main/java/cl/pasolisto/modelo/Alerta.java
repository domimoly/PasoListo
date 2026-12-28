package cl.pasolisto.modelo;

import cl.pasolisto.comun.CampoCifrado;
import com.fasterxml.jackson.annotation.JsonIgnore;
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
import jakarta.persistence.Version;
import java.time.LocalDateTime;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(indexes = {@Index(columnList = "estado"), @Index(columnList = "folio")})
@Getter
@Setter
public class Alerta {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    private NivelAlerta nivel;

    @Enumerated(EnumType.STRING)
    private EstadoAlerta estado = EstadoAlerta.ABIERTA;

    private String titulo;
    private String detalle;
    private String folio;

    @Convert(converter = CampoCifrado.class)
    @Column(length = 400)
    private String pasajero;

    private String paso;
    private String resolucion;
    private String resueltaPor;
    private LocalDateTime creada = LocalDateTime.now();
    private LocalDateTime resuelta;

    @JsonIgnore
    @Version
    private Long version;
}
