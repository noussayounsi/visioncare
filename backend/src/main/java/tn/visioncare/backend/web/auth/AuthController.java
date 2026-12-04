package tn.visioncare.backend.web.auth;

import jakarta.servlet.http.HttpSession;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import tn.visioncare.backend.domain.UserAccount;
import tn.visioncare.backend.domain.UserRole;
import tn.visioncare.backend.repository.UserRepository;
import java.util.Locale;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
 private final UserRepository users; private final PasswordEncoder encoder;
 public AuthController(UserRepository users,PasswordEncoder encoder){this.users=users;this.encoder=encoder;}
 @PostMapping("/register") @ResponseStatus(HttpStatus.CREATED)
 public AuthDtos.UserResponse register(@Valid @RequestBody AuthDtos.RegisterRequest r,HttpSession session,HttpServletRequest request){
  String email=r.email().trim().toLowerCase(Locale.ROOT);
  if(users.existsByEmailIgnoreCase(email)) throw new ResponseStatusException(HttpStatus.CONFLICT,"Cette adresse e-mail est déjà utilisée.");
  UserAccount u=users.save(new UserAccount(r.firstName().trim(),r.lastName().trim(),email,encoder.encode(r.password()),UserRole.USER));
  request.changeSessionId(); session.setAttribute("VC_USER_ID",u.getId()); session.setAttribute("VC_USER_ROLE",u.getRole().name());
  return AuthDtos.UserResponse.from(u);
 }
 @PostMapping("/login")
 public AuthDtos.UserResponse login(@Valid @RequestBody AuthDtos.LoginRequest r,HttpSession session,HttpServletRequest request){
  UserAccount u=users.findByEmailIgnoreCase(r.email().trim()).orElseThrow(()->new ResponseStatusException(HttpStatus.UNAUTHORIZED,"Identifiants invalides."));
  if(!encoder.matches(r.password(),u.getPasswordHash())) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,"Identifiants invalides.");
  request.changeSessionId(); session.setAttribute("VC_USER_ID",u.getId()); session.setAttribute("VC_USER_ROLE",u.getRole().name());
  return AuthDtos.UserResponse.from(u);
 }
 @GetMapping("/me") public AuthDtos.UserResponse me(HttpSession session){
  Object id=session.getAttribute("VC_USER_ID");
  if(!(id instanceof Long userId)) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
  return AuthDtos.UserResponse.from(users.findById(userId).orElseThrow(()->new ResponseStatusException(HttpStatus.UNAUTHORIZED)));
 }
 @PostMapping("/logout") @ResponseStatus(HttpStatus.NO_CONTENT) public void logout(HttpSession session){session.invalidate();}
}
