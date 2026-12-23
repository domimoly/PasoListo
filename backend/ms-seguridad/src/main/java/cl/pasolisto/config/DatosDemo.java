package cl.pasolisto.config;

import cl.pasolisto.comun.Rol;
import cl.pasolisto.modelo.Usuario;
import cl.pasolisto.repositorio.UsuarioRepository;
import java.time.LocalDate;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@ConditionalOnProperty("app.demo.activa")
@RequiredArgsConstructor
public class DatosDemo implements CommandLineRunner {

    private final UsuarioRepository usuarios;
    private final PasswordEncoder encoder;

    @Value("${app.demo.clave}")
    private String clave;

    @Override
    public void run(String... args) {
        if (usuarios.count() > 0) return;
        String cifrada = encoder.encode(clave);
        usuarios.saveAll(List.of(
                usuario("44444444-4", "Camila Soto Rojas", "camila@ejemplo.cl", "Chile", Rol.TURISTA, cifrada),
                usuario("AAB123456", "Mateo Funes", "mateo@ejemplo.com", "Argentina", Rol.TURISTA, cifrada),
                usuario("11111111-1", "Andrea Lagos Vera", "funcionario@ejemplo.cl", "Chile", Rol.PDI, cifrada),
                usuario("22222222-2", "Pablo Molina Díaz", "inspector@ejemplo.cl", "Chile", Rol.SAG, cifrada),
                usuario("33333333-3", "Laura Ibáñez Pino", "admin@ejemplo.cl", "Chile", Rol.ADMIN, cifrada)));
        Usuario supervisora = usuario("55555555-5", "Elena Rojas Fuentes", "supervisora@ejemplo.cl", "Chile", Rol.SAG, cifrada);
        supervisora.setSupervisor(true);
        usuarios.save(supervisora);
    }

    private static Usuario usuario(String documento, String nombre, String correo, String pais, Rol rol, String cifrada) {
        Usuario u = new Usuario();
        u.setDocumento(documento);
        u.setNombre(nombre);
        u.setCorreo(correo);
        u.setNacionalidad(pais);
        u.setNacimiento(LocalDate.of(1990, 5, 14));
        u.setRol(rol);
        u.setClave(cifrada);
        u.setUltimoAcceso(LocalDate.now().minusDays(1).atTime(18, 20));
        if (rol == Rol.PDI) u.setPaso("Los Libertadores");
        return u;
    }
}
