package tn.visioncare.backend.web.glasses;

public class DuplicateGlassesReferenceException extends RuntimeException {

    public DuplicateGlassesReferenceException(String reference) {
        super("La référence " + reference + " existe déjà");
    }
}
