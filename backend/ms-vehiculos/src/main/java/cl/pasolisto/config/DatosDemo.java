package cl.pasolisto.config;

import cl.pasolisto.comun.EstadoTransito;
import cl.pasolisto.modelo.Dispositivo;
import cl.pasolisto.modelo.EstadoDispositivo;
import cl.pasolisto.modelo.Sentido;
import cl.pasolisto.modelo.Transito;
import cl.pasolisto.repositorio.DispositivoRepository;
import cl.pasolisto.repositorio.TransitoRepository;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

@Component
@ConditionalOnProperty("app.demo.activa")
@RequiredArgsConstructor
public class DatosDemo implements CommandLineRunner {

    private static final String[] PASOS = {"Los Libertadores", "Cardenal Samoré", "Chacalluta"};
    private static final int[] MINUTOS = {31, 17, 12};
    private static final String[] NOMBRES = {"Jorge", "Luis", "Andrés", "Mateo", "Roberto", "Javier", "Marcela", "Paula", "Hernán", "Diego", "Carolina", "Víctor"};
    private static final String[] APELLIDOS = {"Castro", "Ortega", "Morales", "Fernández", "Silva", "Santos", "Vera", "Molina", "Paredes", "Cáceres", "Lagos", "Ibáñez"};
    private static final String[] TRANSPORTES = {"Ruta de los Andes", "Transportes Aconcagua", "Carga Austral", "Logística del Norte", "Cordillera Express"};
    private static final String[] BUSES = {"Buses Cordillera", "Andino Bus", "Ruta Sur"};
    private static final String[] CARGAS = {"Repuestos", "Carbonato", "Vinos", "Salmón", "Químicos", "Electrónica", "Madera", "Fruta", "Papel", "Maquinaria"};
    private static final String LETRAS = "BCDFGHJKLPRSTVWXYZ";

    private final TransitoRepository transitos;
    private final DispositivoRepository dispositivos;
    private final Random azar = new Random(20261223);

    @Override
    public void run(String... args) {
        if (transitos.count() > 0) return;
        crearDispositivos();
        crearTransitos();
    }

    private void crearDispositivos() {
        String[] tipos = {"Báscula 1", "Báscula 2", "Cámara de patentes", "Lector QR"};
        for (String paso : PASOS) {
            for (String tipo : tipos) {
                boolean caido = paso.equals(PASOS[2]) && tipo.equals("Báscula 2");
                boolean ajuste = paso.equals(PASOS[1]) && tipo.equals("Cámara de patentes");
                Dispositivo d = new Dispositivo();
                d.setNombre(tipo);
                d.setPaso(paso);
                d.setEstado(caido ? EstadoDispositivo.SIN_RESPUESTA : ajuste ? EstadoDispositivo.AJUSTE : EstadoDispositivo.EN_LINEA);
                d.setLatencia(caido ? null : azar.nextInt(20, 60));
                d.setSenal(LocalDateTime.now().minusMinutes(caido ? 12 : 0));
                dispositivos.save(d);
            }
        }
    }

    private void crearTransitos() {
        LocalDateTime ahora = LocalDateTime.now();
        List<Transito> lista = new ArrayList<>();
        for (int dia = 30; dia >= 0; dia--) {
            LocalDate fecha = ahora.toLocalDate().minusDays(dia);
            int cantidad = 58 + azar.nextInt(22) + (fecha.getDayOfWeek().getValue() >= 6 ? 26 : 0);
            for (int i = 0; i < cantidad; i++) {
                LocalDateTime hora = fecha.atStartOfDay().plusMinutes((long) (Math.min(Math.max(azar.nextGaussian() * 0.2 + 0.55, 0), 0.999) * 1440));
                if (hora.isBefore(ahora)) lista.add(transito(hora, ahora, azar.nextInt(100) < 9));
            }
        }
        for (int i = 0; i < 6; i++) lista.add(transito(ahora.minusMinutes(4L + i * 4), ahora, i == 1));
        lista.sort((a, b) -> a.getFecha().compareTo(b.getFecha()));
        for (int i = 0; i < lista.size(); i++) lista.get(i).setManifiesto("PL-%d-%05d".formatted(lista.get(i).getFecha().getYear(), i + 1));
        transitos.saveAll(lista);
    }

    private Transito transito(LocalDateTime hora, LocalDateTime ahora, boolean observado) {
        double r = azar.nextDouble();
        int paso = r < 0.55 ? 0 : r < 0.82 ? 1 : 2;
        int demora = demora(MINUTOS[paso], hora);
        int clase = azar.nextInt(100);
        boolean camion = clase < 55;
        BigDecimal peso = camion ? BigDecimal.valueOf(80 + azar.nextInt(220), 1) : null;

        Transito t = new Transito();
        t.setPatente("" + letra() + letra() + letra() + letra() + (10 + azar.nextInt(90)));
        t.setConductor(elegir(NOMBRES) + " " + elegir(APELLIDOS));
        t.setTipo(camion ? "Camión" : clase < 92 ? "Auto" : "Bus");
        t.setPersonas(camion ? 1 + azar.nextInt(2) : clase < 92 ? 1 + azar.nextInt(5) : 18 + azar.nextInt(26));
        t.setSentido(azar.nextInt(100) < 53 ? Sentido.INGRESO : Sentido.SALIDA);
        t.setTransportista(camion ? elegir(TRANSPORTES) : clase < 92 ? "Particular" : elegir(BUSES));
        t.setPaso(PASOS[paso]);
        t.setCarga(camion ? elegir(CARGAS) : "Equipaje");
        t.setToneladas(peso);
        t.setFecha(hora);
        t.agregar(hora, "Ingreso a la fila", PASOS[paso] + ", caseta " + (1 + azar.nextInt(8)) + ".", false);
        t.agregar(hora.plusMinutes(2), "Documento del conductor", "RUN vigente, sin alertas.", false);
        t.agregar(hora.plusMinutes(3), "Patente leída", "La cámara reconoció " + t.getPatente() + ".", false);
        if (!camion) {
            t.agregar(hora.plusMinutes(4), "Revisión de equipaje", observado ? "Hay equipaje sin declarar." : t.getPersonas() + " personas, sin observaciones.", observado);
        } else if (observado) {
            t.agregar(hora.plusMinutes(4), "Pesaje", "La báscula midió " + texto(peso.add(BigDecimal.valueOf(25, 1))) + " t. El manifiesto dice " + texto(peso) + " t.", true);
        } else {
            t.agregar(hora.plusMinutes(4), "Pesaje", "La báscula midió " + texto(peso) + " t, igual que el manifiesto.", false);
        }
        if (hora.plusMinutes(demora).isAfter(ahora)) {
            t.setEstado(observado ? EstadoTransito.INSPECCION : EstadoTransito.EN_TRANSITO);
            t.getEventos().removeIf(e -> e.getHora().isAfter(ahora));
        } else {
            boolean rechazado = observado && azar.nextInt(100) < 62;
            t.setEstado(rechazado ? EstadoTransito.RECHAZADO : EstadoTransito.APROBADO);
            t.setMinutos(demora);
            t.agregar(hora.plusMinutes(demora), rechazado ? "Cruce rechazado" : "Salida autorizada", !rechazado ? "Documentos en regla." : camion ? "El peso no coincide con el manifiesto." : "Llevaba equipaje sin declarar.", rechazado);
        }
        return t;
    }

    // Más fila después de almuerzo y los fines de semana
    private int demora(int base, LocalDateTime hora) {
        double fila = 0.6 + 1.2 * Math.exp(-Math.pow(hora.getHour() - 15, 2) / 18.0);
        double finde = hora.getDayOfWeek().getValue() >= 6 ? 1.4 : 1;
        return Math.max(6, (int) Math.round(base * fila * finde + azar.nextGaussian() * 6));
    }

    private static String texto(BigDecimal n) {
        return n.toPlainString().replace('.', ',');
    }

    private char letra() {
        return LETRAS.charAt(azar.nextInt(LETRAS.length()));
    }

    private String elegir(String[] opciones) {
        return opciones[azar.nextInt(opciones.length)];
    }
}
