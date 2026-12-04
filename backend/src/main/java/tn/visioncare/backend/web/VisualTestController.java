package tn.visioncare.backend.web;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;
@RestController
@RequestMapping("/api/tests")
public class VisualTestController {
 private final JdbcTemplate jdbc;
 public VisualTestController(JdbcTemplate jdbc){this.jdbc=jdbc;}
 public record AttemptRequest(@NotBlank String testCode,@Min(0) @Max(100) Integer resultScore,String interpretation){}
 @PostMapping("/attempts") public Map<String,Object> save(@Valid @RequestBody AttemptRequest r,Authentication auth){
  Long userId=Long.valueOf(auth.getName());
  Long testId=jdbc.queryForObject("select id from visual_tests where code = ? and active = true",Long.class,r.testCode());
  Long id=jdbc.queryForObject("insert into test_attempts(user_id,visual_test_id,result_score,interpretation) values(?,?,?,?) returning id",Long.class,userId,testId,r.resultScore(),r.interpretation());
  return jdbc.queryForMap("select ta.id, vt.code as test_type, ta.completed_at, ta.result_score, ta.interpretation from test_attempts ta join visual_tests vt on vt.id=ta.visual_test_id where ta.id=?",id);
 }
 @GetMapping("/history") public List<Map<String,Object>> history(Authentication auth){
  return jdbc.queryForList("select ta.id, vt.code as test_type, ta.completed_at, ta.result_score, ta.interpretation from test_attempts ta join visual_tests vt on vt.id=ta.visual_test_id where ta.user_id=? order by ta.completed_at desc",Long.valueOf(auth.getName()));
 }
}
