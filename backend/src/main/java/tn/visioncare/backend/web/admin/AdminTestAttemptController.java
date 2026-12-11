package tn.visioncare.backend.web.admin;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.Instant;
import java.util.List;

/**
 * Third full CRUD of the application (after glasses and brands), reserved to ADMIN.
 * It manages the educational test results stored in test_attempts: the same rows the
 * logged-in user sees in /api/tests/history, but with every account and write access.
 * A result is never a diagnosis: the UI keeps the "indicatif" wording.
 */
@RestController
@RequestMapping("/api/admin/test-attempts")
@Tag(name = "Administration · résultats", description = "CRUD des résultats de tests indicatifs (ADMIN)")
public class AdminTestAttemptController {

    private final JdbcTemplate jdbc;

    public AdminTestAttemptController(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    /** Body of POST/PUT /api/admin/test-attempts. */
    public record TestAttemptRequest(
            @NotNull Long userId,
            @NotBlank String testCode,
            @Min(0) @Max(100) Integer resultScore,
            @Size(max = 500) String interpretation,
            Instant completedAt) {
    }

    /** One result joined with its account and test, so the admin table needs no extra call. */
    public record TestAttemptResponse(
            Long id,
            Long userId,
            String userName,
            String userEmail,
            String testCode,
            Instant completedAt,
            Integer resultScore,
            String interpretation) {
    }

    /** Minimal account lookup for the admin select (no password, no birth year). */
    public record AdminUser(Long id, String firstName, String lastName, String email, String role) {
    }

    private static final String SELECT = """
            select ta.id, ta.user_id,
                   trim(u.first_name || ' ' || u.last_name) as user_name,
                   u.email as user_email,
                   vt.code as test_code,
                   ta.completed_at, ta.result_score, ta.interpretation
            from test_attempts ta
            join users u on u.id = ta.user_id
            join visual_tests vt on vt.id = ta.visual_test_id
            """;

    private static final RowMapper<TestAttemptResponse> MAPPER = (ResultSet rs, int row) -> new TestAttemptResponse(
            rs.getLong("id"),
            rs.getLong("user_id"),
            rs.getString("user_name"),
            rs.getString("user_email"),
            rs.getString("test_code"),
            rs.getTimestamp("completed_at").toInstant(),
            (Integer) rs.getObject("result_score"),
            rs.getString("interpretation"));

    @GetMapping
    @Operation(summary = "Lister tous les résultats",
            description = "Tous les comptes, du plus récent au plus ancien. Réservé ADMIN.",
            responses = {@ApiResponse(responseCode = "200", description = "Liste des résultats"),
                    @ApiResponse(responseCode = "401", description = "Non connecté"),
                    @ApiResponse(responseCode = "403", description = "Rôle ADMIN requis")})
    public List<TestAttemptResponse> findAll() {
        return jdbc.query(SELECT + " order by ta.completed_at desc, ta.id desc", MAPPER);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Consulter un résultat", description = "Réservé ADMIN.",
            responses = {@ApiResponse(responseCode = "200", description = "Résultat trouvé"),
                    @ApiResponse(responseCode = "401", description = "Non connecté"),
                    @ApiResponse(responseCode = "403", description = "Rôle ADMIN requis"),
                    @ApiResponse(responseCode = "404", description = "Résultat inexistant")})
    public TestAttemptResponse findById(
            @Parameter(description = "Identifiant technique du résultat", example = "12") @PathVariable Long id) {
        return find(id);
    }

    @GetMapping("/users")
    @Operation(summary = "Lister les comptes pour le formulaire",
            description = "Identifiant, nom, courriel et rôle. Réservé ADMIN.",
            responses = {@ApiResponse(responseCode = "200", description = "Liste des comptes"),
                    @ApiResponse(responseCode = "401", description = "Non connecté"),
                    @ApiResponse(responseCode = "403", description = "Rôle ADMIN requis")})
    public List<AdminUser> users() {
        return jdbc.query("""
                select id, first_name, last_name, email, role
                from users
                order by last_name, first_name, id
                """, (rs, row) -> new AdminUser(
                rs.getLong("id"),
                rs.getString("first_name"),
                rs.getString("last_name"),
                rs.getString("email"),
                rs.getString("role")));
    }

    @PostMapping
    @Operation(summary = "Créer un résultat",
            description = "Corps : userId, testCode (LETTER-READING ou COMFORT-QUESTIONNAIRE), resultScore 0 à 100, "
                    + "interpretation, completedAt facultatif (maintenant par défaut). Réservé ADMIN.",
            responses = {@ApiResponse(responseCode = "201", description = "Résultat créé"),
                    @ApiResponse(responseCode = "400", description = "Corps invalide, compte ou test inconnu"),
                    @ApiResponse(responseCode = "401", description = "Non connecté"),
                    @ApiResponse(responseCode = "403", description = "Rôle ADMIN requis")})
    public ResponseEntity<TestAttemptResponse> create(@Valid @RequestBody TestAttemptRequest request) {
        Long testId = requireTest(request.testCode());
        requireUser(request.userId());
        Long id = jdbc.queryForObject("""
                insert into test_attempts(user_id, visual_test_id, completed_at, result_score, interpretation)
                values (?, ?, coalesce(?, current_timestamp), ?, ?)
                returning id
                """, Long.class, request.userId(), testId, request.completedAt(),
                request.resultScore(), normalize(request.interpretation()));
        return ResponseEntity.status(HttpStatus.CREATED).body(find(id));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Modifier un résultat",
            description = "Corps : TestAttemptRequest. La date existante est conservée si completedAt est absent. Réservé ADMIN.",
            responses = {@ApiResponse(responseCode = "200", description = "Résultat modifié"),
                    @ApiResponse(responseCode = "400", description = "Corps invalide, compte ou test inconnu"),
                    @ApiResponse(responseCode = "401", description = "Non connecté"),
                    @ApiResponse(responseCode = "403", description = "Rôle ADMIN requis"),
                    @ApiResponse(responseCode = "404", description = "Résultat inexistant")})
    public TestAttemptResponse update(
            @Parameter(description = "Identifiant technique du résultat", example = "12") @PathVariable Long id,
            @Valid @RequestBody TestAttemptRequest request) {
        find(id);
        Long testId = requireTest(request.testCode());
        requireUser(request.userId());
        jdbc.update("""
                update test_attempts
                set user_id = ?, visual_test_id = ?, result_score = ?, interpretation = ?,
                    completed_at = coalesce(?, completed_at)
                where id = ?
                """, request.userId(), testId, request.resultScore(), normalize(request.interpretation()),
                request.completedAt(), id);
        return find(id);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Supprimer un résultat", description = "Réservé ADMIN.",
            responses = {@ApiResponse(responseCode = "204", description = "Résultat supprimé"),
                    @ApiResponse(responseCode = "401", description = "Non connecté"),
                    @ApiResponse(responseCode = "403", description = "Rôle ADMIN requis"),
                    @ApiResponse(responseCode = "404", description = "Résultat inexistant")})
    public ResponseEntity<Void> delete(
            @Parameter(description = "Identifiant technique du résultat", example = "12") @PathVariable Long id) {
        int deleted = jdbc.update("delete from test_attempts where id = ?", id);
        if (deleted == 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Résultat introuvable : " + id);
        }
        return ResponseEntity.noContent().build();
    }

    private TestAttemptResponse find(Long id) {
        List<TestAttemptResponse> rows = jdbc.query(SELECT + " where ta.id = ?", MAPPER, id);
        if (rows.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Résultat introuvable : " + id);
        }
        return rows.getFirst();
    }

    private Long requireTest(String code) {
        List<Long> ids = jdbc.queryForList(
                "select id from visual_tests where code = ? and active = true", Long.class, code);
        if (ids.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Test inconnu ou inactif : " + code);
        }
        return ids.getFirst();
    }

    private void requireUser(Long userId) {
        Long count = jdbc.queryForObject("select count(*) from users where id = ?", Long.class, userId);
        if (count == null || count == 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Compte inconnu : " + userId);
        }
    }

    private static String normalize(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
