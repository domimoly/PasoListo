package cl.pasolisto.comun;

import static org.assertj.core.api.Assertions.assertThat;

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

    @ParameterizedTest
    @ValueSource(strings = {"João Conceição", "Jean-Pierre Roy", "Ana O'Higgins", "Ana O’Higgins", "Łukasz Kowalski", "Li Na", "Joa\u0303o Silva"})
    void aceptaNombresDeOtrosPaises(String nombre) {
        assertThat(Validador.nombre(nombre)).isTrue();
    }

    @ParameterizedTest
    @ValueSource(strings = {"-----", "Ana 2 Soto", "Ana <b>Soto", "Ana"})
    void rechazaLoQueNoEsUnNombre(String nombre) {
        assertThat(Validador.nombre(nombre)).isFalse();
    }

    @Test
    void cifraElCorreoYLoRecupera() throws Exception {
        CampoCifrado campo = new CampoCifrado("clave de prueba");
        String guardado = campo.convertToDatabaseColumn("camila@ejemplo.cl");
        assertThat(guardado).doesNotContain("camila").isNotEqualTo(campo.convertToDatabaseColumn("camila@ejemplo.cl"));
        assertThat(campo.convertToEntityAttribute(guardado)).isEqualTo("camila@ejemplo.cl");
    }
}
