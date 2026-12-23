package cl.pasolisto.controlador;

import cl.pasolisto.comun.Pase;
import cl.pasolisto.modelo.Usuario;
import cl.pasolisto.servicio.UsuarioService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/usuarios")
@RequiredArgsConstructor
public class UsuariosController {

    record Activar(boolean activo) {
    }

    private final UsuarioService usuarios;

    @GetMapping
    List<Usuario> todos() {
        return usuarios.todos();
    }

    @PostMapping("/{id}/activo")
    Usuario activar(@AuthenticationPrincipal Pase admin, @PathVariable Long id, @RequestBody Activar datos) {
        return usuarios.activar(admin, id, datos.activo());
    }
}
