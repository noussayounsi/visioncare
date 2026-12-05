package tn.visioncare.backend.web.auth;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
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
@Tag(name = "Authentification", description = "Comptes, session et profil (cookie de session HTTP)")
@RequestMapping("/api/auth")
public class AuthController {
 private final UserRepository users; private final PasswordEncoder encoder;
 public AuthController(UserRepository users,PasswordEncoder encoder){this.users=users;this.encoder=encoder;}
@Operation(summary = "Créer un compte", description = "Corps : prénom, nom, e-mail, mot de passe (8 à 72 caractères, haché avec BCrypt). Crée un compte USER et ouvre la session.", responses = {@ApiResponse(responseCode = "201", description = "Compte créé, utilisateur connecté"), @ApiResponse(responseCode = "400", description = "Corps de requête invalide (validation)"), @ApiResponse(responseCode = "409", description = "E-mail déjà utilisé")})
  @PostMapping("/register") @ResponseStatus(HttpStatus.CREATED)
 public AuthDtos.UserResponse register(@Valid @RequestBody AuthDtos.RegisterRequest r,HttpSession session,HttpServletRequest request){
  String email=r.email().trim().toLowerCase(Locale.ROOT);
  if(users.existsByEmailIgnoreCase(email)) throw new ResponseStatusException(HttpStatus.CONFLICT,"Cette adresse e-mail est déjà utilisée.");
  UserAccount u=users.save(new UserAccount(r.firstName().trim(),r.lastName().trim(),email,encoder.encode(r.password()),UserRole.USER));
  request.changeSessionId(); session.setAttribute("VC_USER_ID",u.getId()); session.setAttribute("VC_USER_ROLE",u.getRole().name());
  return AuthDtos.UserResponse.from(u);
 }
@Operation(summary = "Se connecter", description = "Corps : e-mail et mot de passe. Ouvre une session (cookie JSESSIONID).", responses = {@ApiResponse(responseCode = "200", description = "Utilisateur connecté"), @ApiResponse(responseCode = "400", description = "Corps de requête invalide (validation)"), @ApiResponse(responseCode = "401", description = "Identifiants invalides")})
  @PostMapping("/login")
 public AuthDtos.UserResponse login(@Valid @RequestBody AuthDtos.LoginRequest r,HttpSession session,HttpServletRequest request){
  UserAccount u=users.findByEmailIgnoreCase(r.email().trim()).orElseThrow(()->new ResponseStatusException(HttpStatus.UNAUTHORIZED,"Identifiants invalides."));
  if(!encoder.matches(r.password(),u.getPasswordHash())) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,"Identifiants invalides.");
  request.changeSessionId(); session.setAttribute("VC_USER_ID",u.getId()); session.setAttribute("VC_USER_ROLE",u.getRole().name());
  return AuthDtos.UserResponse.from(u);
 }
@Operation(summary = "Session courante", description = "Retourne l'utilisateur connecté.", responses = {@ApiResponse(responseCode = "200", description = "Utilisateur connecté"), @ApiResponse(responseCode = "401", description = "Non connecté")})
  @GetMapping("/me") public AuthDtos.UserResponse me(HttpSession session){
  Object id=session.getAttribute("VC_USER_ID");
  if(!(id instanceof Long userId)) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
  return AuthDtos.UserResponse.from(users.findById(userId).orElseThrow(()->new ResponseStatusException(HttpStatus.UNAUTHORIZED)));
 }
@Operation(summary = "Modifier son profil", description = "Corps : prénom, nom, e-mail, année de naissance (1900 à 2100, optionnelle).", responses = {@ApiResponse(responseCode = "200", description = "Profil modifié"), @ApiResponse(responseCode = "400", description = "Corps de requête invalide (validation)"), @ApiResponse(responseCode = "401", description = "Non connecté"), @ApiResponse(responseCode = "409", description = "E-mail déjà utilisé")})
  @PutMapping("/me") public AuthDtos.UserResponse update(@Valid @RequestBody AuthDtos.UpdateProfileRequest r,HttpSession session){
  Object id=session.getAttribute("VC_USER_ID");
  if(!(id instanceof Long userId)) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
  UserAccount u=users.findById(userId).orElseThrow(()->new ResponseStatusException(HttpStatus.UNAUTHORIZED));
  String email=r.email().trim().toLowerCase(Locale.ROOT);
  if(!email.equalsIgnoreCase(u.getEmail())&&users.existsByEmailIgnoreCase(email)) throw new ResponseStatusException(HttpStatus.CONFLICT,"Cette adresse e-mail est déjà utilisée.");
  u.updateProfile(r.firstName().trim(),r.lastName()==null?"":r.lastName().trim(),email,r.birthYear());
  return AuthDtos.UserResponse.from(users.save(u));
 }
@Operation(summary = "Se déconnecter", description = "Invalide la session.", responses = {@ApiResponse(responseCode = "204", description = "Session fermée")})
  @PostMapping("/logout") @ResponseStatus(HttpStatus.NO_CONTENT) public void logout(HttpSession session){session.invalidate();}
}
