package cl.pasolisto.servicio;

import cl.pasolisto.config.ErrorApi;
import cl.pasolisto.dto.Informes;
import cl.pasolisto.modelo.Dispositivo;
import cl.pasolisto.modelo.EstadoDispositivo;
import cl.pasolisto.modelo.Usuario;
import cl.pasolisto.repositorio.DispositivoRepository;
import cl.pasolisto.repositorio.UsuarioRepository;
import com.sun.management.OperatingSystemMXBean;
import com.zaxxer.hikari.HikariDataSource;
import java.io.File;
import java.lang.management.ManagementFactory;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Comparator;
import java.util.List;
import java.util.concurrent.ThreadLocalRandom;
import javax.sql.DataSource;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.ConnectionCallback;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class SistemaService {

    private static final DateTimeFormatter HORA = DateTimeFormatter.ofPattern("HH:mm:ss");

    private final JdbcTemplate jdbc;
    private final DataSource origen;
    private final DispositivoRepository dispositivos;
    private final UsuarioRepository usuarios;
    private final AuditoriaService auditoria;

    public Informes.Infraestructura infraestructura() {
        var so = (OperatingSystemMXBean) ManagementFactory.getOperatingSystemMXBean();
        Runtime vm = Runtime.getRuntime();
        long usada = vm.totalMemory() - vm.freeMemory();
        File disco = new File(".");
        long inicio = System.nanoTime();
        jdbc.queryForObject("select 1", Integer.class);
        double latencia = Math.round((System.nanoTime() - inicio) / 10_000.0) / 100.0;
        String base = jdbc.execute((ConnectionCallback<String>) c -> c.getMetaData().getDatabaseProductName());
        HikariDataSource grupo = origen instanceof HikariDataSource h ? h : null;
        int conexiones = grupo == null ? 0 : grupo.getHikariPoolMXBean().getActiveConnections();
        long activo = ManagementFactory.getRuntimeMXBean().getUptime() / 60_000;
        int hilos = ManagementFactory.getThreadMXBean().getThreadCount();
        String hora = HORA.format(LocalDateTime.now());
        List<String> registro = List.of(
                hora + "  " + base + " respondió en " + String.valueOf(latencia).replace('.', ',') + " ms",
                hora + "  " + hilos + " hilos activos, " + vm.availableProcessors() + " procesadores",
                hora + "  Dispositivos sin respuesta: "
                        + dispositivos.findAll().stream().filter(d -> d.getEstado() == EstadoDispositivo.SIN_RESPUESTA).count());
        return new Informes.Infraestructura(porcentaje(so.getCpuLoad()), porcentaje((double) usada / vm.maxMemory()),
                usada / 1_048_576, vm.maxMemory() / 1_048_576,
                porcentaje(1 - (double) disco.getUsableSpace() / Math.max(disco.getTotalSpace(), 1)),
                latencia, base, conexiones, grupo == null ? 0 : grupo.getMaximumPoolSize(), activo, hilos, registro);
    }

    public List<Dispositivo> dispositivos() {
        return dispositivos.findAllByOrderByPasoAscNombreAsc();
    }

    public Dispositivo accion(Usuario admin, Long id, String accion) {
        Dispositivo d = dispositivos.findById(id).orElseThrow(() -> ErrorApi.noExiste("Ese dispositivo no existe."));
        switch (accion) {
            case "probar" -> {
                if (d.getEstado() == EstadoDispositivo.SIN_RESPUESTA) {
                    throw ErrorApi.invalido(d.getNombre() + " no responde. Pruebe a reiniciarlo.");
                }
            }
            case "reiniciar" -> d.setEstado(EstadoDispositivo.EN_LINEA);
            case "calibrar" -> {
                if (d.getEstado() == EstadoDispositivo.SIN_RESPUESTA) {
                    throw ErrorApi.invalido("Reinicie " + d.getNombre() + " antes de calibrarlo.");
                }
                d.setEstado(EstadoDispositivo.EN_LINEA);
            }
            default -> throw ErrorApi.invalido("Esa acción no existe.");
        }
        d.setLatencia(ThreadLocalRandom.current().nextInt(18, 60));
        d.setSenal(LocalDateTime.now());
        auditoria.anotar(admin, "Usó " + accion + " en un dispositivo", d.getNombre() + ", " + d.getPaso());
        return dispositivos.save(d);
    }

    public List<Usuario> usuarios() {
        return usuarios.findAll().stream().sorted(Comparator.comparing(Usuario::getRol).thenComparing(Usuario::getNombre)).toList();
    }

    public Usuario activar(Usuario admin, Long id, boolean activo) {
        Usuario u = usuarios.findById(id).orElseThrow(() -> ErrorApi.noExiste("Esa cuenta no existe."));
        if (u.getId().equals(admin.getId())) throw ErrorApi.invalido("No puede desactivar su propia cuenta.");
        u.setActivo(activo);
        auditoria.anotar(admin, activo ? "Activó una cuenta" : "Desactivó una cuenta", u.getNombre());
        return usuarios.save(u);
    }

    private static double porcentaje(double valor) {
        return Math.round(Math.min(Math.max(valor, 0), 1) * 1000) / 10.0;
    }
}
