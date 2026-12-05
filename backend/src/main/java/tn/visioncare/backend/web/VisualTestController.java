package tn.visioncare.backend.web;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;
import java.util.Map;
@RestController
@Tag(name = "Tests visuels", description = "Résultats indicatifs des tests (jamais un diagnostic)")
@RequestMapping("/api/tests")
public class VisualTestController {
 private final JdbcTemplate jdbc;
 public VisualTestController(JdbcTemplate jdbc){this.jdbc=jdbc;}
 public record AttemptRequest(@NotBlank String testCode,@Min(0) @Max(100) Integer resultScore,String interpretation){}
@Operation(summary = "Enregistrer un résultat", description = "Corps : testCode (LETTER-READING ou COMFORT-QUESTIONNAIRE), resultScore 0 à 100 (lettres : acuité x 100 ; confort : score sur 18), interpretation.", responses = {@ApiResponse(responseCode = "200", description = "Résultat enregistré"), @ApiResponse(responseCode = "400", description = "Corps de requête invalide ou test inconnu"), @ApiResponse(responseCode = "401", description = "Non connecté")})
  @PostMapping("/attempts") public Map<String,Object> save(@Valid @RequestBody AttemptRequest r,Authentication auth){
  Long userId=Long.valueOf(auth.getName());
  Long testId=jdbc.queryForList("select id from visual_tests where code = ? and active = true",Long.class,r.testCode()).stream().findFirst()
   .orElseThrow(()->new ResponseStatusException(HttpStatus.BAD_REQUEST,"Test inconnu : "+r.testCode()));
  Long id=jdbc.queryForObject("insert into test_attempts(user_id,visual_test_id,result_score,interpretation) values(?,?,?,?) returning id",Long.class,userId,testId,r.resultScore(),r.interpretation());
  return jdbc.queryForMap("select ta.id, vt.code as test_type, ta.completed_at, ta.result_score, ta.interpretation from test_attempts ta join visual_tests vt on vt.id=ta.visual_test_id where ta.id=?",id);
 }
@Operation(summary = "Effacer son historique", description = "Supprime tous les résultats de l'utilisateur connecté.", responses = {@ApiResponse(responseCode = "204", description = "Historique effacé"), @ApiResponse(responseCode = "401", description = "Non connecté")})
  @DeleteMapping("/history") @org.springframework.web.bind.annotation.ResponseStatus(org.springframework.http.HttpStatus.NO_CONTENT)
 public void clearHistory(Authentication auth){jdbc.update("delete from test_attempts where user_id=?",Long.valueOf(auth.getName()));}
@Operation(summary = "Consulter son historique", description = "Résultats de l'utilisateur connecté, du plus récent au plus ancien.", responses = {@ApiResponse(responseCode = "200", description = "Historique"), @ApiResponse(responseCode = "401", description = "Non connecté")})
  @GetMapping("/history") public List<Map<String,Object>> history(Authentication auth){
  return jdbc.queryForList("select ta.id, vt.code as test_type, ta.completed_at, ta.result_score, ta.interpretation from test_attempts ta join visual_tests vt on vt.id=ta.visual_test_id where ta.user_id=? order by ta.completed_at desc",Long.valueOf(auth.getName()));
 }
}
