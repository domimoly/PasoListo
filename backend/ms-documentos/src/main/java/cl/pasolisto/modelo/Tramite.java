package cl.pasolisto.modelo;

import cl.pasolisto.comun.CampoCifrado;
import cl.pasolisto.comun.Olvido;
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
import java.time.LocalDate;
import java.time.LocalDateTime;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(indexes = {@Index(columnList = "patente"), @Index(columnList = "estado"), @Index(columnList = "documento")})
@Getter
@Setter
public class Tramite {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 12)
    private String folio;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private TipoTramite tipo;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private EstadoTramite estado;

    @Column(nullable = false, length = 20)
    private String documento;

    @Convert(converter = CampoCifrado.class)
    @Column(nullable = false, length = 400)
    private String pasajero;

    private String paso;
    private String cruce;
    private LocalDate fecha;

    private String patente;
    private String paisPatente;
    private String tipoVehiculo;
    private String marca;
    private String modelo;
    private Integer anio;
    private Integer dias;

    private String categoria;
    private String producto;
    private String cantidad;
    private Boolean certificado;
    private String paisOrigen;
    private String numeroCertificado;
    private String descripcion;

    @Convert(converter = CampoCifrado.class)
    @Column(length = 400)
    private String menor;

    @Convert(converter = CampoCifrado.class)
    @Column(length = 400)
    private String documentoMenor;

    private LocalDate nacimientoMenor;
    private String compania;
    private String folioNotarial;
    private String notaria;

    @Column(length = 500)
    private String motivo;
    private String revisadoPor;
    private LocalDateTime revisado;
    private LocalDateTime creado = LocalDateTime.now();

    @JsonIgnore
    @Version
    private Long version;

    // Queda lo que necesitan los reportes, sin nada que identifique a la persona
    public void olvidarPersonas() {
        documento = "ELIMINADO";
        pasajero = Olvido.NOMBRE;
        patente = null;
        numeroCertificado = null;
        descripcion = null;
        menor = null;
        documentoMenor = null;
        nacimientoMenor = null;
        folioNotarial = null;
        notaria = null;
    }
}
