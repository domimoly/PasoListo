package cl.pasolisto;

import static org.assertj.core.api.Assertions.assertThat;

import cl.pasolisto.seguridad.CampoCifrado;
import cl.pasolisto.servicio.CodigoService;
import cl.pasolisto.servicio.Validador;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;

class ValidadorTest {

    @ParameterizedTest
    @ValueSource(strings = {"12.345.678-5", "12345678-5", "11.111.111-1", "1.000.005-k"})
    void aceptaRutCorrecto(String rut) {
        assertThat(Validador.rut(rut)).isTrue();
    }

    @ParameterizedTest
    @ValueSource(strings = {"12.345.678-9", "224-3", "asdasd", ""})
    void rechazaRutIncorrecto(String rut) {
        assertThat(Validador.rut(rut)).isFalse();
    }

    @ParameterizedTest
    @CsvSource({"Chile,KJWP32,true", "Chile,AB1234,true", "Chile,AEIO12,false", "Argentina,AF123GT,true", "Argentina,ABC123,true",
            "Argentina,KJWP32,false", "Perú,A1B234,true", "Chile,,false"})
    void revisaLaPatenteSegunElPais(String pais, String patente, boolean valida) {
        assertThat(Validador.patente(pais, patente)).isEqualTo(valida);
    }

    @Test
    void cifraElCorreoYLoRecupera() throws Exception {
        CampoCifrado campo = new CampoCifrado("clave de prueba");
        String guardado = campo.convertToDatabaseColumn("camila@ejemplo.cl");
        assertThat(guardado).doesNotContain("camila").isNotEqualTo(campo.convertToDatabaseColumn("camila@ejemplo.cl"));
        assertThat(campo.convertToEntityAttribute(guardado)).isEqualTo("camila@ejemplo.cl");
    }

    @Test
    void elCodigoSirveUnaVezYSeBloqueaTrasCincoFallos() {
        CodigoService codigos = new CodigoService();
        String codigo = codigos.crear("entrar", "1-9");
        assertThat(codigos.usar("clave", "1-9", codigo)).isFalse();
        assertThat(codigos.usar("entrar", "1-9", codigo)).isTrue();
        assertThat(codigos.usar("entrar", "1-9", codigo)).isFalse();

        String otro = codigos.crear("entrar", "1-9");
        for (int i = 0; i < 5; i++) codigos.usar("entrar", "1-9", "nada");
        assertThat(codigos.usar("entrar", "1-9", otro)).isFalse();
    }
}
