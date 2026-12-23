package cl.pasolisto.modelo;

import cl.pasolisto.comun.EstadoTransito;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(indexes = {@Index(columnList = "fecha"), @Index(columnList = "patente")})
@Getter
@Setter
public class Transito {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String manifiesto;
    private String patente;
    private String conductor;
    private String transportista;
    private String paso;
    private String carga;
    private BigDecimal toneladas;
    private Integer minutos;
    private String tipo;
    private int personas;
    private LocalDateTime fecha;

    @Enumerated(EnumType.STRING)
    private EstadoTransito estado;

    @Enumerated(EnumType.STRING)
    private Sentido sentido;

    @JsonIgnore
    @Version
    private Long version;

    @JsonIgnore
    @OneToMany(mappedBy = "transito", cascade = CascadeType.ALL)
    private List<Evento> eventos = new ArrayList<>();

    public void agregar(LocalDateTime hora, String titulo, String detalle, boolean grave) {
        Evento evento = new Evento();
        evento.setTransito(this);
        evento.setHora(hora);
        evento.setTitulo(titulo);
        evento.setDetalle(detalle);
        evento.setGrave(grave);
        eventos.add(evento);
    }
}
