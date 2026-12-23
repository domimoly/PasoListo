package cl.pasolisto.config;

import cl.pasolisto.dto.Solicitudes;
import cl.pasolisto.modelo.Control;
import cl.pasolisto.modelo.Dispositivo;
import cl.pasolisto.modelo.EstadoDispositivo;
import cl.pasolisto.modelo.EstadoTramite;
import cl.pasolisto.modelo.EstadoTransito;
import cl.pasolisto.modelo.Rol;
import cl.pasolisto.modelo.Sentido;
import cl.pasolisto.modelo.TipoControl;
import cl.pasolisto.modelo.TipoTramite;
import cl.pasolisto.modelo.Tramite;
import cl.pasolisto.modelo.Transito;
import cl.pasolisto.modelo.Usuario;
import cl.pasolisto.repositorio.ControlRepository;
import cl.pasolisto.repositorio.DispositivoRepository;
import cl.pasolisto.repositorio.TramiteRepository;
import cl.pasolisto.repositorio.TransitoRepository;
import cl.pasolisto.repositorio.UsuarioRepository;
import cl.pasolisto.servicio.ControlService;
import cl.pasolisto.servicio.TramiteService;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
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
    private static final String SALIDA = "Salida del país";
    private static final String LETRAS = "BCDFGHJKLPRSTVWXYZ";

    private final UsuarioRepository usuarios;
    private final TransitoRepository transitos;
    private final DispositivoRepository dispositivos;
    private final TramiteRepository historialTramites;
    private final ControlRepository historialControles;
    private final TramiteService tramites;
    private final ControlService controles;
    private final PasswordEncoder encoder;
    private final Random azar = new Random(20261223);

    @Value("${app.demo.clave}")
    private String clave;

    @Override
    public void run(String... args) {
        if (usuarios.count() > 0) return;
        String cifrada = encoder.encode(clave);
        Usuario camila = usuario("44444444-4", "Camila Soto Rojas", "camila@ejemplo.cl", "Chile", Rol.TURISTA, cifrada);
        Usuario mateo = usuario("AAB123456", "Mateo Funes", "mateo@ejemplo.com", "Argentina", Rol.TURISTA, cifrada);
        Usuario pdi = usuario("11111111-1", "Andrea Lagos Vera", "funcionario@ejemplo.cl", "Chile", Rol.PDI, cifrada);
        Usuario sag = usuario("22222222-2", "Pablo Molina Díaz", "inspector@ejemplo.cl", "Chile", Rol.SAG, cifrada);
        usuario("33333333-3", "Laura Ibáñez Pino", "admin@ejemplo.cl", "Chile", Rol.ADMIN, cifrada);

        Usuario supervisora = usuario("55555555-5", "Elena Rojas Fuentes", "supervisora@ejemplo.cl", "Chile", Rol.SAG, cifrada);
        supervisora.setSupervisor(true);
        usuarios.save(supervisora);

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

        controles.identidad(pdi, new Solicitudes.Identidad("44.444.444-4", false));
        controles.identidad(pdi, new Solicitudes.Identidad("AAB123456", true));
        controles.identidad(pdi, new Solicitudes.Identidad("99.999.999-9", false));
        controles.menor(pdi, new Solicitudes.Menor("Martín Lagos Vera", "24.567.890-8", LocalDate.now().minusYears(12), "Camila Soto Rojas", "44.444.444-4",
                SALIDA, "Otro adulto", "51877"));
        controles.notarial(pdi, new Solicitudes.Notarial("48213", "Sofía Soto Rojas", "Notaría de Los Andes", LocalDate.now().minusDays(20)));

        crearDispositivos();
        crearTransitos();
    }

    private Usuario usuario(String documento, String nombre, String correo, String pais, Rol rol, String cifrada) {
        Usuario u = new Usuario();
        u.setDocumento(documento);
        u.setNombre(nombre);
        u.setCorreo(correo);
        u.setNacionalidad(pais);
        u.setNacimiento(LocalDate.of(1990, 5, 14));
        u.setRol(rol);
        u.setClave(cifrada);
        u.setUltimoAcceso(LocalDate.now().minusDays(1).atTime(18, 20));
        if (rol == Rol.PDI) u.setPaso(PASOS[0]);
        return usuarios.save(u);
    }

    private Tramite vehiculo(Usuario u, String patente, String pais, String tipo, String marca, String modelo, int anio, int dias, Integer en, boolean borrador) {
        return tramites.guardar(u, null, Solicitudes.DatosTramite.builder().tipo(TipoTramite.VEHICULO).borrador(borrador).paso(PASOS[0]).cruce(SALIDA)
                .fecha(en == null ? null : LocalDate.now().plusDays(en)).patente(patente).paisPatente(pais).tipoVehiculo(tipo).marca(marca).modelo(modelo)
                .anio(anio).dias(dias).build());
    }

    private Tramite sag(Usuario u, String categoria, String producto, String cantidad, String descripcion, boolean certificado, String origen, int en) {
        return tramites.guardar(u, null, Solicitudes.DatosTramite.builder().tipo(TipoTramite.SAG).paso(PASOS[0]).fecha(LocalDate.now().plusDays(en))
                .categoria(categoria).producto(producto).cantidad(cantidad).descripcion(descripcion).certificado(certificado)
                .numeroCertificado(certificado ? "CZE-" + (10_000 + azar.nextInt(90_000)) : null).paisOrigen(origen).build());
    }

    private void crearHistorial(Usuario pasajero) {
        LocalDateTime hoy = LocalDate.now().atTime(9, 0);
        List<Control> menores = new ArrayList<>();
        List<Tramite> declaraciones = new ArrayList<>();
        for (int dia = 30; dia > 0; dia--) {
            for (int i = azar.nextInt(4); i > 0; i--) {
                Control c = new Control();
                c.setTipo(TipoControl.MENOR);
                c.setFolio("CT-" + (100_000 + azar.nextInt(900_000)));
                c.setDocumento("P" + (1_000_000 + azar.nextInt(9_000_000)));
                c.setNombre(elegir(NOMBRES) + " " + elegir(APELLIDOS));
                c.setAcompanante(elegir(NOMBRES) + " " + elegir(APELLIDOS));
                c.setMovimiento(azar.nextBoolean() ? SALIDA : "Ingreso al país");
                c.setPaso(elegir(PASOS));
                c.setAprobado(azar.nextInt(10) > 0);
                c.setDetalle(c.isAprobado() ? "Documentos y permiso en regla." : "El permiso notarial no figura en el registro de notarías.");
                c.setFuncionario("Turno anterior");
                c.setFecha(hoy.minusDays(dia).plusMinutes(azar.nextInt(600)));
                menores.add(c);
            }
            if (azar.nextInt(10) < 7) declaraciones.add(declaracion(pasajero, hoy.minusDays(dia).plusMinutes(azar.nextInt(600))));
        }
        historialControles.saveAll(menores);
        historialTramites.saveAll(declaraciones);
    }

    private Tramite declaracion(Usuario pasajero, LocalDateTime creado) {
        boolean certificado = azar.nextInt(3) > 0;
        Tramite t = new Tramite();
        t.setUsuario(pasajero);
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
        int demora = Math.max(10, (int) (MINUTOS[paso] + azar.nextGaussian() * 6));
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
