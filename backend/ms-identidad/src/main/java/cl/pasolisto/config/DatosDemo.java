package cl.pasolisto.config;

import cl.pasolisto.modelo.Control;
import cl.pasolisto.modelo.TipoControl;
import cl.pasolisto.repositorio.ControlRepository;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

@Component
@ConditionalOnProperty("app.demo.activa")
@RequiredArgsConstructor
public class DatosDemo implements CommandLineRunner {

    private static final String[] PASOS = {"Los Libertadores", "Cardenal Samoré", "Chacalluta"};
    private static final String[] NOMBRES = {"Jorge", "Luis", "Andrés", "Mateo", "Roberto", "Javier", "Marcela", "Paula", "Hernán", "Diego", "Carolina", "Víctor"};
    private static final String[] APELLIDOS = {"Castro", "Ortega", "Morales", "Fernández", "Silva", "Santos", "Vera", "Molina", "Paredes", "Cáceres", "Lagos", "Ibáñez"};
    private static final String SALIDA = "Salida del país";

    private final ControlRepository controles;
    private final Random azar = new Random(20261223);

    @Override
    public void run(String... args) {
        if (controles.count() > 0) return;
        crearHistorial();
        deHoy(TipoControl.IDENTIDAD, "44444444-4", "Camila Soto Rojas", true, "Documento vigente y sin alertas.");
        deHoy(TipoControl.IDENTIDAD, "AAB123456", "Mateo Funes", true, "Documento vigente y sin alertas.");
        deHoy(TipoControl.IDENTIDAD, "99999999-9", "Sin cuenta en el sistema", false, "El documento está vencido o tiene una orden de retención.");
        Control menor = control(TipoControl.MENOR, "24567890-8", "Martín Lagos Vera", true, "Viaja con: otro adulto. Permiso notarial válido.");
        menor.setMovimiento(SALIDA);
        menor.setAcompanante("Camila Soto Rojas");
        controles.save(menor);
        deHoy(TipoControl.NOTARIAL, "Folio 48213", "Sofía Soto Rojas", true, "Autorización válida de Notaría de Los Andes.");
    }

    private void deHoy(TipoControl tipo, String documento, String nombre, boolean aprobado, String detalle) {
        controles.save(control(tipo, documento, nombre, aprobado, detalle));
    }

    private Control control(TipoControl tipo, String documento, String nombre, boolean aprobado, String detalle) {
        Control c = new Control();
        c.setTipo(tipo);
        c.setFolio("CT-" + (100_000 + azar.nextInt(900_000)));
        c.setDocumento(documento);
        c.setNombre(nombre);
        c.setAprobado(aprobado);
        c.setDetalle(detalle);
        c.setFuncionario("Andrea Lagos Vera");
        c.setPaso(PASOS[0]);
        return c;
    }

    private void crearHistorial() {
        LocalDateTime hoy = LocalDate.now().atTime(9, 0);
        List<Control> lista = new ArrayList<>();
        for (int dia = 30; dia > 0; dia--) {
            for (int i = azar.nextInt(4); i > 0; i--) {
                boolean aprobado = azar.nextInt(10) > 0;
                Control c = control(TipoControl.MENOR, "P" + (1_000_000 + azar.nextInt(9_000_000)), elegir(NOMBRES) + " " + elegir(APELLIDOS), aprobado,
                        aprobado ? "Documentos y permiso en regla." : "El permiso notarial no figura en el registro de notarías.");
                c.setAcompanante(elegir(NOMBRES) + " " + elegir(APELLIDOS));
                c.setMovimiento(azar.nextBoolean() ? SALIDA : "Ingreso al país");
                c.setPaso(elegir(PASOS));
                c.setFuncionario("Turno anterior");
                c.setFecha(hoy.minusDays(dia).plusMinutes(azar.nextInt(600)));
                lista.add(c);
            }
        }
        controles.saveAll(lista);
    }

    private String elegir(String[] opciones) {
        return opciones[azar.nextInt(opciones.length)];
    }
}
