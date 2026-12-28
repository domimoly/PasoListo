package cl.pasolisto.config;

import cl.pasolisto.comun.ErrorApi;
import cl.pasolisto.comun.Pase;
import cl.pasolisto.comun.Rol;
import cl.pasolisto.dto.CuentaNueva;
import cl.pasolisto.repositorio.UsuarioRepository;
import cl.pasolisto.servicio.UsuarioService;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validator;
import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class PrimerAdmin implements CommandLineRunner {

    private static final Pase SISTEMA = new Pase(null, "Sistema", null, null, false, null);

    private final UsuarioRepository usuarios;
    private final UsuarioService cuentas;
    private final Validator validador;

    @Value("${app.demo.activa}")
    private boolean demo;
    @Value("${app.admin.run}")
    private String run;
    @Value("${app.admin.nombre}")
    private String nombre;
    @Value("${app.admin.correo}")
    private String correo;

    @Override
    public void run(String... args) {
        if (demo || run.isBlank() || usuarios.existsByRol(Rol.ADMIN)) return;
        CuentaNueva datos = new CuentaNueva(run, nombre, correo, Rol.ADMIN, null, false);
        List<String> fallas = validador.validate(datos).stream().map(ConstraintViolation::getMessage).toList();
        if (!fallas.isEmpty()) {
            log.error("No se creó la cuenta de administrador: {}", fallas);
            return;
        }
        try {
            cuentas.crear(SISTEMA, datos);
            log.info("Se creó la cuenta de administrador de {}", nombre);
        } catch (ErrorApi e) {
            log.error("No se creó la cuenta de administrador: {}", e.getCampos().values());
        }
    }
}
