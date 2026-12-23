package cl.pasolisto.config;

import cl.pasolisto.comun.Pase;
import cl.pasolisto.comun.Rol;
import cl.pasolisto.dto.Solicitudes;
import cl.pasolisto.modelo.EstadoTramite;
import cl.pasolisto.modelo.TipoTramite;
import cl.pasolisto.modelo.Tramite;
import cl.pasolisto.repositorio.TramiteRepository;
import cl.pasolisto.servicio.TramiteService;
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
    private static final String SALIDA = "Salida del país";

    private final TramiteRepository historial;
    private final TramiteService tramites;
    private final Random azar = new Random(20261223);

    @Override
    public void run(String... args) {
        if (historial.count() > 0) return;
        Pase camila = new Pase("44444444-4", "Camila Soto Rojas", Rol.TURISTA, null, false, LocalDate.of(1990, 5, 14));
        Pase mateo = new Pase("AAB123456", "Mateo Funes", Rol.TURISTA, null, false, LocalDate.of(1990, 5, 14));
        Pase pdi = new Pase("11111111-1", "Andrea Lagos Vera", Rol.PDI, PASOS[0], false, null);
        Pase sag = new Pase("22222222-2", "Pablo Molina Díaz", Rol.SAG, null, false, null);

        crearHistorial(mateo);
        Tramite auto = vehiculo(camila, "KJWP32", "Chile", "Auto", "Toyota", "RAV4", 2022, 12, 3, false);
        tramites.decidir(pdi, auto.getFolio(), new Solicitudes.Decision(true, null));
        vehiculo(mateo, "AF123GT", "Argentina", "Camioneta", "Ford", "Ranger", 2020, 20, 2, false);
        vehiculo(camila, "LKRT55", "Chile", "Moto", "Honda", "XR 250", 2023, 5, null, true);
        tramites.guardar(camila, null, Solicitudes.DatosTramite.builder().tipo(TipoTramite.MENOR).paso(PASOS[0]).cruce(SALIDA)
                .fecha(LocalDate.now().plusDays(3)).menor("Sofía Soto Rojas").documentoMenor("23.456.789-6").nacimientoMenor(LocalDate.now().minusYears(9))
                .compania("Uno de sus padres").folioNotarial("48213").notaria("Notaría de Los Andes").build());
        sag(camila, "Animal", "Perro", "1", null, true, "Chile", 3);
        Tramite fruta = sag(camila, "Producto", "Frutas", "3 kg", "Duraznos frescos de una feria", false, "Argentina", 1);
        tramites.decidir(sag, fruta.getFolio(),
                new Solicitudes.Decision(false, "No tiene certificado fitosanitario. Puede dejar la fruta en el paso o pedir el certificado y declarar de nuevo."));
        sag(mateo, "Producto", "Miel", "2 frascos", "Miel artesanal en frascos de vidrio", false, "Argentina", 2);
        sag(mateo, "Producto", "Madera", "1 mueble", "Velador de madera sin barniz", false, "Argentina", 2);
        sag(mateo, "Animal", "Gato", "2", null, true, "Argentina", 2);
    }

    private Tramite vehiculo(Pase u, String patente, String pais, String tipo, String marca, String modelo, int anio, int dias, Integer en, boolean borrador) {
        return tramites.guardar(u, null, Solicitudes.DatosTramite.builder().tipo(TipoTramite.VEHICULO).borrador(borrador).paso(PASOS[0]).cruce(SALIDA)
                .fecha(en == null ? null : LocalDate.now().plusDays(en)).patente(patente).paisPatente(pais).tipoVehiculo(tipo).marca(marca).modelo(modelo)
                .anio(anio).dias(dias).build());
    }

    private Tramite sag(Pase u, String categoria, String producto, String cantidad, String descripcion, boolean certificado, String origen, int en) {
        return tramites.guardar(u, null, Solicitudes.DatosTramite.builder().tipo(TipoTramite.SAG).paso(PASOS[0]).fecha(LocalDate.now().plusDays(en))
                .categoria(categoria).producto(producto).cantidad(cantidad).descripcion(descripcion).certificado(certificado)
                .numeroCertificado(certificado ? "CZE-" + (10_000 + azar.nextInt(90_000)) : null).paisOrigen(origen).build());
    }

    private void crearHistorial(Pase pasajero) {
        LocalDateTime hoy = LocalDate.now().atTime(9, 0);
        List<Tramite> lista = new ArrayList<>();
        for (int dia = 30; dia > 0; dia--) {
            if (azar.nextInt(10) < 7) lista.add(declaracion(pasajero, hoy.minusDays(dia).plusMinutes(azar.nextInt(600))));
        }
        historial.saveAll(lista);
    }

    private Tramite declaracion(Pase pasajero, LocalDateTime creado) {
        boolean certificado = azar.nextInt(3) > 0;
        Tramite t = new Tramite();
        t.setDocumento(pasajero.documento());
        t.setPasajero(pasajero.nombre());
        t.setTipo(TipoTramite.SAG);
        t.setFolio("SAG-" + (100_000 + azar.nextInt(900_000)));
        t.setCategoria("Producto");
        t.setProducto(elegir(new String[]{"Frutas", "Lácteos", "Miel", "Semillas o plantas", "Madera"}));
        t.setCantidad((1 + azar.nextInt(4)) + " kg");
        t.setDescripcion("Para consumo personal");
        t.setCertificado(certificado);
        t.setNumeroCertificado(certificado ? "CZE-" + (10_000 + azar.nextInt(90_000)) : null);
        t.setPaisOrigen("Argentina");
        t.setCruce("Ingreso al país");
        t.setPaso(elegir(PASOS));
        t.setFecha(creado.toLocalDate().plusDays(1));
        t.setEstado(certificado ? EstadoTramite.APROBADO : EstadoTramite.RECHAZADO);
        t.setMotivo(certificado ? null : "No tenía certificado sanitario.");
        t.setRevisadoPor("Turno anterior");
        t.setRevisado(creado.plusHours(20));
        t.setCreado(creado);
        return t;
    }

    private String elegir(String[] opciones) {
        return opciones[azar.nextInt(opciones.length)];
    }
}
