package cl.pasolisto.servicio;

import cl.pasolisto.comun.Auditor;
import cl.pasolisto.comun.ErrorApi;
import cl.pasolisto.comun.Pase;
import cl.pasolisto.modelo.Usuario;
import cl.pasolisto.repositorio.UsuarioRepository;
import java.util.Comparator;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class UsuarioService {

    private final UsuarioRepository usuarios;
    private final Auditor auditor;

    public List<Usuario> todos() {
        return usuarios.findAll().stream().sorted(Comparator.comparing(Usuario::getRol).thenComparing(Usuario::getNombre)).toList();
    }

    public Usuario activar(Pase admin, Long id, boolean activo) {
        Usuario u = usuarios.findById(id).orElseThrow(() -> ErrorApi.noExiste("Esa cuenta no existe."));
        if (u.getDocumento().equals(admin.documento())) throw ErrorApi.invalido("No puede desactivar su propia cuenta.");
        u.setActivo(activo);
        auditor.anotar(admin, activo ? "Activó una cuenta" : "Desactivó una cuenta", u.getNombre());
        return usuarios.save(u);
    }
}
