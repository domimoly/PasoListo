package cl.pasolisto.servicio;

import cl.pasolisto.comun.Auditor;
import cl.pasolisto.comun.Buzon;
import cl.pasolisto.comun.ErrorApi;
import cl.pasolisto.comun.Mensaje;
import cl.pasolisto.comun.Opciones;
import cl.pasolisto.comun.Pase;
import cl.pasolisto.comun.Rol;
import cl.pasolisto.comun.Validador;
import cl.pasolisto.dto.CuentaNueva;
import cl.pasolisto.modelo.Usuario;
import cl.pasolisto.repositorio.UsuarioRepository;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class UsuarioService {

    private final UsuarioRepository usuarios;
    private final PasswordEncoder encoder;
    private final Auditor auditor;
    private final Buzon buzon;

    public List<Usuario> todos() {
        return usuarios.findAll().stream().sorted(Comparator.comparing(Usuario::getRol).thenComparing(Usuario::getNombre)).toList();
    }

    public Usuario crear(Pase admin, CuentaNueva datos) {
        String documento = Validador.normalizar(datos.documento());
        boolean pdi = datos.rol() == Rol.PDI;
        Map<String, String> e = new LinkedHashMap<>();
        if (!Validador.rut(documento)) e.put("documento", "El RUN no es válido. Ejemplo: 12.345.678-5");
        else if (usuarios.existsByDocumento(documento)) e.put("documento", "Ya existe una cuenta con este documento.");
        if (!Validador.nombre(datos.nombre())) e.put("nombre", "Escriba el nombre completo, sin números.");
        if (datos.rol() == Rol.TURISTA) e.put("rol", "Elija un cargo de funcionario.");
        if (pdi && Opciones.falta(Opciones.PASOS, datos.paso())) e.put("paso", "Elija el paso fronterizo.");
        if (!e.isEmpty()) throw ErrorApi.campos(e);

        Usuario u = new Usuario();
        u.setDocumento(documento);
        u.setNombre(datos.nombre().trim());
        u.setCorreo(datos.correo().trim());
        u.setNacionalidad("Chile");
        u.setRol(datos.rol());
        u.setPaso(pdi ? datos.paso() : null);
        u.setSupervisor(datos.rol() == Rol.SAG && datos.supervisor());
        u.setClave(encoder.encode(UUID.randomUUID().toString()));
        usuarios.save(u);
        auditor.anotar(admin, "Creó una cuenta de funcionario", u.getNombre());
        buzon.enviar("ms-notificaciones", "/correos", Mensaje.para(documento, "Su cuenta está lista",
                "Elija su contraseña en Olvidé mi contraseña, con su RUN y este correo.", "/recuperar"));
        return u;
    }

    public Usuario activar(Pase admin, Long id, boolean activo) {
        Usuario u = usuarios.findById(id).orElseThrow(() -> ErrorApi.noExiste("Esa cuenta no existe."));
        if (u.getDocumento().equals(admin.documento())) throw ErrorApi.invalido("No puede desactivar su propia cuenta.");
        u.setActivo(activo);
        auditor.anotar(admin, activo ? "Activó una cuenta" : "Desactivó una cuenta", u.getNombre());
        return usuarios.save(u);
    }
}
