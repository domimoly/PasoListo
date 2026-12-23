package cl.pasolisto.comun;

import com.zaxxer.hikari.HikariDataSource;
import java.lang.management.ManagementFactory;
import javax.sql.DataSource;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.ConnectionCallback;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
class EstadoController {

    private final JdbcTemplate jdbc;
    private final DataSource origen;

    @GetMapping("/interno/estado")
    EstadoServicio estado() {
        Runtime vm = Runtime.getRuntime();
        long inicio = System.nanoTime();
        jdbc.queryForObject("select 1", Integer.class);
        double latencia = Math.round((System.nanoTime() - inicio) / 10_000.0) / 100.0;
        String base = jdbc.execute((ConnectionCallback<String>) c -> c.getMetaData().getDatabaseProductName());
        HikariDataSource grupo = origen instanceof HikariDataSource h ? h : null;
        return new EstadoServicio((vm.totalMemory() - vm.freeMemory()) / 1_048_576, vm.maxMemory() / 1_048_576,
                ManagementFactory.getThreadMXBean().getThreadCount(), ManagementFactory.getRuntimeMXBean().getUptime() / 60_000, base, latencia,
                grupo == null ? 0 : grupo.getHikariPoolMXBean().getActiveConnections(), grupo == null ? 0 : grupo.getMaximumPoolSize());
    }
}
