package tn.visioncare.backend.web.brand;

public class DuplicateBrandNameException extends RuntimeException {

    public DuplicateBrandNameException(String name) {
        super("Une marque portant le nom « " + name + " » existe déjà");
    }
}
