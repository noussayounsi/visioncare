package tn.visioncare.backend.web.auth;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
public final class AuthDtos {
 private AuthDtos(){}
 public record RegisterRequest(@NotBlank @Size(max=80) String firstName,@NotBlank @Size(max=80) String lastName,
  @NotBlank @Email String email,@NotBlank @Size(min=8,max=72) String password){}
 public record LoginRequest(@NotBlank @Email String email,@NotBlank String password){}
 public record UpdateProfileRequest(@NotBlank @Size(max=80) String firstName,@Size(max=80) String lastName,
  @NotBlank @Email String email,@Min(1900) @Max(2100) Short birthYear){}
 public record UserResponse(Long id,String firstName,String lastName,String email,String role,Short birthYear){
  public static UserResponse from(tn.visioncare.backend.domain.UserAccount u){return new UserResponse(u.getId(),u.getFirstName(),u.getLastName(),u.getEmail(),u.getRole().name(),u.getBirthYear());}
 }
}
