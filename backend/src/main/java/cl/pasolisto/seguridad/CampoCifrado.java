package cl.pasolisto.seguridad;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.Base64;
import javax.crypto.Cipher;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
@Converter
public class CampoCifrado implements AttributeConverter<String, String> {

    private static final int LARGO_IV = 12;
    private final SecureRandom azar = new SecureRandom();
    private final SecretKeySpec clave;

    public CampoCifrado(@Value("${app.datos.clave}") String clave) throws GeneralSecurityException {
        byte[] resumen = MessageDigest.getInstance("SHA-256").digest(clave.getBytes(StandardCharsets.UTF_8));
        this.clave = new SecretKeySpec(resumen, "AES");
    }

    @Override
    public String convertToDatabaseColumn(String valor) {
        if (valor == null) return null;
        try {
            byte[] iv = new byte[LARGO_IV];
            azar.nextBytes(iv);
            byte[] cifrado = cifrador(Cipher.ENCRYPT_MODE, iv).doFinal(valor.getBytes(StandardCharsets.UTF_8));
            return Base64.getEncoder().encodeToString(ByteBuffer.allocate(iv.length + cifrado.length).put(iv).put(cifrado).array());
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException("No se pudo cifrar el dato", e);
        }
    }

    @Override
    public String convertToEntityAttribute(String guardado) {
        if (guardado == null) return null;
        try {
            byte[] datos = Base64.getDecoder().decode(guardado);
            byte[] iv = new byte[LARGO_IV];
            System.arraycopy(datos, 0, iv, 0, LARGO_IV);
            byte[] claro = cifrador(Cipher.DECRYPT_MODE, iv).doFinal(datos, LARGO_IV, datos.length - LARGO_IV);
            return new String(claro, StandardCharsets.UTF_8);
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException("No se pudo leer el dato cifrado", e);
        }
    }

    private Cipher cifrador(int modo, byte[] iv) throws GeneralSecurityException {
        Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
        cipher.init(modo, clave, new GCMParameterSpec(128, iv));
        return cipher;
    }
}
