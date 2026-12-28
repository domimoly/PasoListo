package cl.pasolisto.servicio;

import cl.pasolisto.comun.ErrorApi;
import cl.pasolisto.comun.Opciones;
import cl.pasolisto.dto.Esperas;
import cl.pasolisto.repositorio.TransitoRepository;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class EsperaService {

    private static final int DIAS = 60;
    private static final int DIAS_PRUEBA = 7;

    private final TransitoRepository transitos;

    public Esperas.Dia dia(String paso, LocalDate fecha) {
        if (Opciones.falta(Opciones.PASOS, paso)) throw ErrorApi.campos(Map.of("paso", "Elija el paso fronterizo."));
        LocalDateTime ahora = LocalDateTime.now();
        return new Esperas.Dia(paso, fecha, new Modelo(transitos.esperas(paso, ahora.minusDays(DIAS), ahora)).horas(fecha));
    }

    // Estima la última semana usando solo los cruces anteriores y la compara con lo que pasó
    public List<Esperas.Precision> precision() {
        LocalDateTime ahora = LocalDateTime.now();
        LocalDateTime corte = ahora.toLocalDate().minusDays(DIAS_PRUEBA).atStartOfDay();
        return Opciones.PASOS.stream().map(paso -> {
            Modelo m = new Modelo(transitos.esperas(paso, corte.minusDays(DIAS), corte));
            List<Esperas.Medido> reales = transitos.medidos(paso, corte, ahora);
            return new Esperas.Precision(paso, reales.size(),
                    redondear(reales.stream().mapToDouble(r -> Math.abs(r.minutos() - m.estimar(r.fecha().toLocalDate(), r.fecha().getHour()))).average().orElse(0)),
                    redondear(reales.stream().mapToDouble(r -> Math.abs(r.minutos() - m.promedio())).average().orElse(0)));
        }).filter(p -> p.cruces() > 0).toList();
    }

    private static double redondear(double n) {
        return Math.round(n * 10) / 10.0;
    }
}
