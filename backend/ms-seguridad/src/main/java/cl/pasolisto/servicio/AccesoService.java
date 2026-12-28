package cl.pasolisto.servicio;

import cl.pasolisto.comun.Auditor;
import cl.pasolisto.comun.Buzon;
import cl.pasolisto.comun.Carta;
import cl.pasolisto.comun.ErrorApi;
import cl.pasolisto.comun.Firma;
import cl.pasolisto.comun.Mensaje;
import cl.pasolisto.comun.Opciones;
import cl.pasolisto.comun.Pase;
import cl.pasolisto.comun.Rol;
import cl.pasolisto.comun.Validador;
import cl.pasolisto.dto.Acceso;
import cl.pasolisto.modelo.SesionCerrada;
import cl.pasolisto.modelo.Usuario;
import cl.pasolisto.repositorio.SesionCerradaRepository;
import cl.pasolisto.repositorio.UsuarioRepository;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AccesoService {

    private static final List<String[]> PRUEBAS = List.of(
            new String[]{"Pasajera", "44.444.444-4"}, new String[]{"Funcionaria PDI", "11.111.111-1"},
            new String[]{"Inspector SAG", "22.222.222-2"}, new String[]{"Administradora", "33.333.333-3"});
    private final UsuarioRepository usuarios;
    private final SesionCerradaRepository cerradas;
    private final PasswordEncoder encoder;
    private final TokenService tokens;
    private final CodigoService codigos;
    private final Auditor auditor;
    private final Buzon buzon;
    private final UsuarioService cuentas;
    private final Firma firma;
    private final Bloqueo bloqueo;

    @Value("${app.demo.activa}")
    private boolean demo;

    @Value("${app.demo.clave}")
    private String claveDemo;

    public List<Acceso.Prueba> pruebas() {
        if (!demo) return List.of();
        return PRUEBAS.stream().map(p -> new Acceso.Prueba(p[0], p[1], claveDemo, !p[0].equals("Pasajera"))).toList();
    }

    public Acceso.Sesion entrar(Acceso.Entrada datos) {
        String documento = Validador.normalizar(datos.documento());
        if (bloqueo.activo(documento)) throw demasiados(5);
        Usuario usuario = usuarios.findByDocumento(documento)
                .filter(u -> encoder.matches(datos.clave(), u.getClave()))
                .orElseThrow(() -> fallo(documento));
        if (!usuario.isActivo()) {
            throw new ErrorApi(HttpStatus.FORBIDDEN, "Su cuenta está desactivada. Pida ayuda al administrador.", Map.of());
        }
        if (datos.funcionario() == (usuario.getRol() == Rol.TURISTA)) {
            throw ErrorApi.invalido(datos.funcionario()
                    ? "Esta cuenta es de pasajero. Entre por la pestaña Pasajeros."
                    : "Esta cuenta es de funcionario. Entre por la pestaña Funcionarios.");
        }
        if (usuario.getRol() == Rol.ADMIN) {
            if (Validador.vacio(datos.codigo())) {
                String codigo = codigos.crear("entrar", documento).orElseThrow(() -> demasiados(15));
                mandarCodigo(usuario.getCorreo(), codigo);
                return pideCodigo(codigo);
            }
            if (!codigos.usar("entrar", documento, datos.codigo().trim())) {
                auditor.avisar(usuario.pase(), "Falló al entrar", "Código incorrecto");
                throw ErrorApi.campos(Map.of("codigo", "El código no es correcto o ya venció."));
            }
        }
        bloqueo.olvidar(documento);
        usuario.setAccesoAnterior(usuario.getUltimoAcceso());
        usuario.setUltimoAcceso(LocalDateTime.now());
        usuarios.save(usuario);
        auditor.anotar(usuario.pase(), "Entró al sistema", "");
        return sesion(usuario);
    }

    public Acceso.Sesion registrar(Acceso.Registro datos) {
        if (!Validador.documento(datos.documento())) {
            throw ErrorApi.campos(Map.of("documento", "El documento no es válido. Ejemplo: 12.345.678-5"));
        }
        exigirNombre(datos.nombre());
        exigirPais(datos.nacionalidad());
        if (Validador.edad(datos.nacimiento()) < 18) {
            throw ErrorApi.campos(Map.of("nacimiento", "Debe ser mayor de 18 años para crear una cuenta."));
        }
        String documento = Validador.normalizar(datos.documento());
        if (usuarios.existsByDocumento(documento)) {
            throw ErrorApi.campos(Map.of("documento", "Ya existe una cuenta con este documento."));
        }
        String correo = datos.correo().trim();
        String llave = documento + " " + correo.toLowerCase(Locale.ROOT);
        if (Validador.vacio(datos.codigo())) {
            String codigo = codigos.crear("registro", llave).orElseThrow(() -> demasiados(15));
            mandarCodigo(correo, codigo);
            return pideCodigo(codigo);
        }
        if (!codigos.usar("registro", llave, datos.codigo().trim())) {
            throw ErrorApi.campos(Map.of("codigo", "El código no es correcto o ya venció."));
        }
        Usuario u = new Usuario();
        u.setDocumento(documento);
        u.setNombre(datos.nombre().trim());
        u.setCorreo(correo);
        u.setNacionalidad(datos.nacionalidad());
        u.setNacimiento(datos.nacimiento());
        u.setClave(encoder.encode(datos.clave()));
        u.setRol(Rol.TURISTA);
        u.setUltimoAcceso(LocalDateTime.now());
        usuarios.save(u);
        auditor.anotar(u.pase(), "Creó su cuenta", "");
        avisar(u, "Su cuenta está lista", "Ya puede declarar su vehículo, a los menores que viajan con usted y lo que trae para el SAG.", "/nuevo");
        return sesion(u);
    }

    public Acceso.CodigoEnviado recuperar(Acceso.Recuperar datos) {
        String documento = Validador.normalizar(datos.documento());
        String codigo = usuarios.findByDocumento(documento)
                .filter(u -> u.getCorreo().equalsIgnoreCase(datos.correo().trim()))
                .flatMap(u -> codigos.crear("clave", documento)).orElse(null);
        if (codigo != null) mandarCodigo(datos.correo().trim(), codigo);
        return new Acceso.CodigoEnviado("Si los datos coinciden, enviamos un código de 6 dígitos a su correo.", demo ? codigo : null);
    }

    public void restablecer(Acceso.Restablecer datos) {
        String documento = Validador.normalizar(datos.documento());
        if (!codigos.usar("clave", documento, datos.codigo().trim())) {
            throw ErrorApi.campos(Map.of("codigo", "El código no es correcto o ya venció."));
        }
        Usuario u = usuarios.findByDocumento(documento).orElseThrow(() -> ErrorApi.noExiste("La cuenta no existe."));
        guardarClave(u, datos.clave());
        bloqueo.olvidar(documento);
    }

    @Transactional
    public void salir(String token) {
        Claims datos;
        try {
            datos = tokens.leer(token);
        } catch (JwtException | IllegalArgumentException e) {
            return;
        }
        if (datos.getId() == null || cerradas.existsById(datos.getId())) return;
        cerradas.deleteByVenceBefore(Instant.now());
        cerradas.save(new SesionCerrada(datos.getId(), datos.getExpiration().toInstant()));
        usuarios.findByDocumento(datos.getSubject()).ifPresent(u -> auditor.anotar(u.pase(), "Cerró su sesión", ""));
    }

    public Optional<String> pase(String token) {
        try {
            Claims datos = tokens.leer(token);
            if (datos.getId() == null || cerradas.existsById(datos.getId())) return Optional.empty();
            return usuarios.findByDocumento(datos.getSubject()).filter(Usuario::isActivo)
                    .filter(u -> u.getClaveCambiada() == null || !datos.getIssuedAt().toInstant().isBefore(u.getClaveCambiada()))
                    .map(u -> firma.dePase(u.pase()));
        } catch (JwtException | IllegalArgumentException e) {
            return Optional.empty();
        }
    }

    public Usuario cuenta(Pase pase) {
        return usuarios.findByDocumento(pase.documento()).orElseThrow(() -> ErrorApi.noExiste("La cuenta no existe."));
    }

    public Acceso.Sesion cambiarClave(Usuario usuario, Acceso.CambioClave datos) {
        exigirClave(usuario, "actual", datos.actual());
        guardarClave(usuario, datos.clave());
        return sesion(usuario);
    }

    @Transactional
    public Usuario editar(Usuario usuario, Acceso.Perfil datos) {
        exigirNombre(datos.nombre());
        exigirPais(datos.nacionalidad());
        String correo = datos.correo().trim();
        String anterior = usuario.getCorreo();
        if (!correo.equalsIgnoreCase(anterior)) {
            exigirClave(usuario, "clave", datos.clave());
            buzon.enviar("ms-notificaciones", "/correos", Mensaje.al(anterior, usuario.getDocumento(), "Cambió su correo",
                    "Desde ahora le escribiremos a " + correo + ". Si no fue usted, cambie su contraseña."));
        }
        usuario.setNombre(datos.nombre().trim());
        usuario.setCorreo(correo);
        usuario.setNacionalidad(datos.nacionalidad());
        auditor.anotar(usuario.pase(), "Editó su perfil", "");
        return usuarios.save(usuario);
    }

    @Transactional
    public void eliminar(Usuario usuario, String clave) {
        exigirClave(usuario, "clave", clave);
        auditor.anotar(usuario.pase(), "Eliminó su cuenta", "");
        cuentas.olvidar(usuario);
        if (!demo) {
            buzon.enviar("ms-notificaciones", "/cartas", new Carta(usuario.getCorreo(), "Eliminamos su cuenta de PasoListo",
                    "Borramos su cuenta, sus borradores y sus mensajes. Si no fue usted, avise al administrador.", Instant.now().plus(Duration.ofDays(1))));
        }
    }

    private void exigirClave(Usuario usuario, String campo, String clave) {
        if (bloqueo.activo(usuario.getDocumento())) throw demasiados(5);
        if (Validador.vacio(clave)) throw ErrorApi.campos(Map.of(campo, "Escriba su contraseña actual."));
        if (!encoder.matches(clave, usuario.getClave())) {
            bloqueo.anotar(usuario.getDocumento());
            throw ErrorApi.campos(Map.of(campo, "La contraseña actual no es correcta."));
        }
    }

    private void guardarClave(Usuario u, String clave) {
        u.setClave(encoder.encode(clave));
        u.setClaveCambiada(Instant.now().truncatedTo(ChronoUnit.SECONDS));
        usuarios.save(u);
        auditor.anotar(u.pase(), "Cambió su contraseña", "");
        avisar(u, "Cambió su contraseña", "Si no fue usted, recupere su cuenta desde la pantalla de entrada.", null);
    }

    private void mandarCodigo(String correo, String codigo) {
        if (demo) return;
        buzon.enviar("ms-notificaciones", "/cartas", new Carta(correo, "Su código de PasoListo",
                "Su código es " + codigo + ". Vence en 5 minutos. Si no lo pidió, ignore este correo.", Instant.now().plus(CodigoService.VIGENCIA)));
    }

    private void avisar(Usuario u, String asunto, String texto, String enlace) {
        buzon.enviar("ms-notificaciones", "/correos", Mensaje.para(u.getDocumento(), asunto, texto, enlace));
    }

    private Acceso.Sesion pideCodigo(String codigo) {
        return new Acceso.Sesion(null, null, null, null, null, false, true, demo ? codigo : null);
    }

    private Acceso.Sesion sesion(Usuario u) {
        return new Acceso.Sesion(tokens.crear(u), u.getNombre(), u.getDocumento(), u.getNacionalidad(), u.getRol(), u.isSupervisor(), false, null);
    }

    private static void exigirNombre(String nombre) {
        if (!Validador.nombre(nombre)) throw ErrorApi.campos(Map.of("nombre", "Escriba su nombre completo, sin números."));
    }

    private static void exigirPais(String nacionalidad) {
        if (Opciones.falta(Opciones.PAISES, nacionalidad)) throw ErrorApi.campos(Map.of("nacionalidad", "Elija su nacionalidad."));
    }

    private static ErrorApi demasiados(int minutos) {
        return new ErrorApi(HttpStatus.TOO_MANY_REQUESTS, "Demasiados intentos. Espere " + minutos + " minutos y vuelva a probar.", Map.of());
    }

    private ErrorApi fallo(String documento) {
        auditor.avisar(usuarios.findByDocumento(documento).map(Usuario::pase).orElse(null), "Falló al entrar", "Contraseña o documento incorrectos");
        bloqueo.anotar(documento);
        return new ErrorApi(HttpStatus.UNAUTHORIZED, "El documento o la contraseña no son correctos.", Map.of());
    }
}
