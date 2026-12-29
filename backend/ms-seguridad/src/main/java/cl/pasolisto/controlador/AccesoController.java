package cl.pasolisto.controlador;

import cl.pasolisto.comun.Pase;
import cl.pasolisto.dto.Acceso;
import cl.pasolisto.modelo.Usuario;
import cl.pasolisto.servicio.AccesoService;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class AccesoController {

    private final AccesoService acceso;

    @GetMapping("/acceso/pruebas")
    List<Acceso.Prueba> pruebas() {
        return acceso.pruebas();
    }

    @PostMapping("/acceso/entrar")
    Acceso.Sesion entrar(@Valid @RequestBody Acceso.Entrada datos) {
        return acceso.entrar(datos);
    }

    @PostMapping("/acceso/salir")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void salir(@Valid @RequestBody Acceso.Salida datos) {
        acceso.salir(datos.token());
    }

    @PostMapping("/acceso/registro")
    ResponseEntity<Acceso.Sesion> registrar(@Valid @RequestBody Acceso.Registro datos) {
        Acceso.Sesion sesion = acceso.registrar(datos);
        return ResponseEntity.status(sesion.pideCodigo() ? HttpStatus.OK : HttpStatus.CREATED).body(sesion);
    }

    @PostMapping("/acceso/recuperar")
    Acceso.CodigoEnviado recuperar(@Valid @RequestBody Acceso.Recuperar datos) {
        return acceso.recuperar(datos);
    }

    @PostMapping("/acceso/restablecer")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void restablecer(@Valid @RequestBody Acceso.Restablecer datos) {
        acceso.restablecer(datos);
    }

    @GetMapping("/cuenta")
    Usuario cuenta(@AuthenticationPrincipal Pase pase) {
        return acceso.cuenta(pase);
    }

    @PutMapping("/cuenta")
    Usuario editar(@AuthenticationPrincipal Pase pase, @Valid @RequestBody Acceso.Perfil datos) {
        return acceso.editar(acceso.cuenta(pase), datos);
    }

    @PutMapping("/cuenta/clave")
    Acceso.Sesion cambiarClave(@AuthenticationPrincipal Pase pase, @Valid @RequestBody Acceso.CambioClave datos) {
        return acceso.cambiarClave(acceso.cuenta(pase), datos);
    }

    @PostMapping("/cuenta/eliminar")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void eliminar(@AuthenticationPrincipal Pase pase, @Valid @RequestBody Acceso.Eliminar datos) {
        acceso.eliminar(acceso.cuenta(pase), datos.clave());
    }
}
