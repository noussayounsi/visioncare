package tn.visioncare.backend.web;
import jakarta.servlet.http.HttpSession;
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
@RequestMapping("/api/ai")
public class AiAssistantController {
 private final AiAssistantService assistant;
 private final Map<String,Deque<Long>> requests=new ConcurrentHashMap<>();
 public AiAssistantController(AiAssistantService assistant){this.assistant=assistant;}
 public record ChatRequest(@NotBlank @Size(max=1000) String message){}
 public record ChatResponse(String answer,String mode){}
 @PostMapping("/chat") public ChatResponse chat(@Valid @RequestBody ChatRequest request,HttpSession session){
  String key=session.getId();long now=System.currentTimeMillis();Deque<Long> history=requests.computeIfAbsent(key,k->new ArrayDeque<>());
  synchronized(history){while(!history.isEmpty()&&now-history.peekFirst()>600_000)history.removeFirst();if(history.size()>=20)throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS,"Limite de messages atteinte. Réessayez dans quelques minutes.");history.addLast(now);}
  return new ChatResponse(assistant.answer(request.message()),"integrated");
 }
}
