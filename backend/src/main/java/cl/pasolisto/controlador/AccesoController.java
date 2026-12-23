package cl.pasolisto.controlador;

import cl.pasolisto.dto.Acceso;
import cl.pasolisto.dto.Solicitudes;
import cl.pasolisto.modelo.Correo;
import cl.pasolisto.modelo.Usuario;
import cl.pasolisto.servicio.AccesoService;
import cl.pasolisto.servicio.CorreoService;
import cl.pasolisto.servicio.TramiteService;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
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
    private final TramiteService tramites;
    private final CorreoService correos;

    @GetMapping("/acceso/pruebas")
    List<Acceso.Prueba> pruebas() {
        return acceso.pruebas();
    }

    @PostMapping("/acceso/entrar")
    Acceso.Sesion entrar(@Valid @RequestBody Acceso.Entrada datos) {
        return acceso.entrar(datos);
    }

    @PostMapping("/acceso/registro")
    @ResponseStatus(HttpStatus.CREATED)
    Acceso.Sesion registrar(@Valid @RequestBody Acceso.Registro datos) {
        return acceso.registrar(datos);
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
    Usuario cuenta(@AuthenticationPrincipal Usuario usuario) {
        return usuario;
    }

    @PutMapping("/cuenta")
    Usuario editar(@AuthenticationPrincipal Usuario usuario, @Valid @RequestBody Acceso.Perfil datos) {
        return acceso.editar(usuario, datos);
    }

    @PutMapping("/cuenta/clave")
    Acceso.Sesion cambiarClave(@AuthenticationPrincipal Usuario usuario, @Valid @RequestBody Acceso.CambioClave datos) {
        return acceso.cambiarClave(usuario, datos);
    }

    @GetMapping("/cuenta/mensajes")
    List<Correo> mensajes(@AuthenticationPrincipal Usuario usuario) {
        return correos.de(usuario);
    }

    @PostMapping("/consulta")
    Solicitudes.Consulta consulta(@Valid @RequestBody Solicitudes.BuscarFolio datos) {
        var t = tramites.consultar(datos);
        return new Solicitudes.Consulta(t.getFolio(), t.getTipo(), t.getEstado(), t.getMotivo(), t.getPaso(), t.getFecha(), t.getRevisado());
    }
}
