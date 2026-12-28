package cl.pasolisto.controlador;

import cl.pasolisto.comun.Pase;
import cl.pasolisto.dto.CuentaNueva;
import cl.pasolisto.modelo.Usuario;
import cl.pasolisto.servicio.UsuarioService;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/usuarios")
@RequiredArgsConstructor
public class UsuariosController {

    record Activar(boolean activo) {
    }

    private final UsuarioService usuarios;

    @GetMapping
    List<Usuario> todos(@RequestParam(defaultValue = "0") int pagina) {
        return usuarios.todos(pagina);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    Usuario crear(@AuthenticationPrincipal Pase admin, @Valid @RequestBody CuentaNueva datos) {
        return usuarios.crear(admin, datos);
    }

    @PostMapping("/{id}/eliminar")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void eliminar(@AuthenticationPrincipal Pase admin, @PathVariable Long id) {
        usuarios.eliminar(admin, id);
    }

    @PostMapping("/{id}/activo")
    Usuario activar(@AuthenticationPrincipal Pase admin, @PathVariable Long id, @RequestBody Activar datos) {
        return usuarios.activar(admin, id, datos.activo());
    }
}
