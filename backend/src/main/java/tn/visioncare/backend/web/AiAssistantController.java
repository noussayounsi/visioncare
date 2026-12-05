package tn.visioncare.backend.web;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import tn.visioncare.backend.service.AiAssistantService;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
@RestController
@Tag(name = "Assistant IA", description = "Assistant pédagogique ; la clé du fournisseur IA reste côté serveur")
@RequestMapping("/api/ai")
public class AiAssistantController {
 private final AiAssistantService assistant;
 static final int MAX_MESSAGES=20,MAX_TRACKED=1000; static final long WINDOW_MS=600_000;
 private final Map<String,Deque<Long>> requests=new ConcurrentHashMap<>();
 public AiAssistantController(AiAssistantService assistant){this.assistant=assistant;}
 public record ChatRequest(@NotBlank @Size(max=1000) String message){}
 public record ChatResponse(String answer,String mode){}
@Operation(summary = "Poser une question à l'assistant", description = "Corps : message (1 à 1000 caractères). Ne pose aucun diagnostic. Limite : 20 messages par adresse IP sur 10 minutes.", responses = {@ApiResponse(responseCode = "200", description = "Réponse de l'assistant"), @ApiResponse(responseCode = "400", description = "Corps de requête invalide (validation)"), @ApiResponse(responseCode = "429", description = "Trop de messages")})
  @PostMapping("/chat") public ChatResponse chat(@Valid @RequestBody ChatRequest request,HttpServletRequest http){
  // Keyed by client IP, not by session: a client without cookie would otherwise get a fresh limit on every call.
  long now=System.currentTimeMillis();
  if(requests.size()>MAX_TRACKED) requests.values().removeIf(h->{synchronized(h){return h.isEmpty()||now-h.peekLast()>WINDOW_MS;}});
  Deque<Long> history=requests.computeIfAbsent(http.getRemoteAddr(),k->new ArrayDeque<>());
  synchronized(history){while(!history.isEmpty()&&now-history.peekFirst()>WINDOW_MS)history.removeFirst();if(history.size()>=MAX_MESSAGES)throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS,"Limite de messages atteinte. Réessayez dans quelques minutes.");history.addLast(now);}
  return new ChatResponse(assistant.answer(request.message()),"integrated");
 }
}
