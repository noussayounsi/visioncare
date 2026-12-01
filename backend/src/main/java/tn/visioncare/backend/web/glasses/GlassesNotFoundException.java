package tn.visioncare.backend.web.glasses;

public class GlassesNotFoundException extends RuntimeException {

    public GlassesNotFoundException(Long id) {
        super("Les lunettes " + id + " sont introuvables");
    }
}
