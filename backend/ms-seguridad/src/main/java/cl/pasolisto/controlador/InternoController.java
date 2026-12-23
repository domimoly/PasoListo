package cl.pasolisto.controlador;

import cl.pasolisto.repositorio.UsuarioRepository;
import cl.pasolisto.servicio.AccesoService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/interno")
@RequiredArgsConstructor
public class InternoController {

    record Persona(String nombre, String correo) {
    }

    private final AccesoService acceso;
    private final UsuarioRepository usuarios;

    @GetMapping("/pase")
    ResponseEntity<String> pase(@RequestHeader("Authorization") String cabecera) {
        return acceso.pase(cabecera.replaceFirst("^Bearer ", "")).map(ResponseEntity::ok).orElse(ResponseEntity.status(401).build());
    }

    @GetMapping("/personas/{documento}")
    Persona persona(@PathVariable String documento) {
        return usuarios.findByDocumento(documento).map(u -> new Persona(u.getNombre(), u.getCorreo())).orElse(null);
    }
}
