package cl.pasolisto.dto;

import cl.pasolisto.modelo.Tramite;
import java.util.List;
import tools.jackson.databind.JsonNode;

public record Hallado(Tramite tramite, List<Revision> revisiones, JsonNode transito) {

    public record Revision(String nombre, boolean bien, String detalle) {
    }
}
