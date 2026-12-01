package tn.visioncare.backend.web;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import tn.visioncare.backend.web.brand.BrandNotFoundException;
import tn.visioncare.backend.web.brand.DuplicateBrandNameException;
import tn.visioncare.backend.web.glasses.DuplicateGlassesReferenceException;
import tn.visioncare.backend.web.glasses.GlassesNotFoundException;

import java.util.LinkedHashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(BrandNotFoundException.class)
    public ResponseEntity<ApiError> handleNotFound(BrandNotFoundException exception) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ApiError.of(exception.getMessage()));
    }

    @ExceptionHandler(GlassesNotFoundException.class)
    public ResponseEntity<ApiError> handleNotFound(GlassesNotFoundException exception) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ApiError.of(exception.getMessage()));
    }

    @ExceptionHandler(DuplicateBrandNameException.class)
    public ResponseEntity<ApiError> handleConflict(DuplicateBrandNameException exception) {
        return ResponseEntity.status(HttpStatus.CONFLICT).body(ApiError.of(exception.getMessage()));
    }

    @ExceptionHandler(DuplicateGlassesReferenceException.class)
    public ResponseEntity<ApiError> handleConflict(DuplicateGlassesReferenceException exception) {
        return ResponseEntity.status(HttpStatus.CONFLICT).body(ApiError.of(exception.getMessage()));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> handleValidation(MethodArgumentNotValidException exception) {
        Map<String, String> fields = new LinkedHashMap<>();
        exception.getBindingResult().getFieldErrors()
                .forEach(error -> fields.put(error.getField(), error.getDefaultMessage()));

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("message", "Les données envoyées sont invalides");
        body.put("fields", fields);
        return ResponseEntity.badRequest().body(body);
    }
}
