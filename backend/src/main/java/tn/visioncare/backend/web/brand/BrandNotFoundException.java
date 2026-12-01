package tn.visioncare.backend.web.brand;

public class BrandNotFoundException extends RuntimeException {

    public BrandNotFoundException(Long id) {
        super("La marque " + id + " est introuvable");
    }
}
