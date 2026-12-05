package tn.visioncare.backend.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.filter.OncePerRequestFilter;
import java.io.IOException;
import java.util.List;

@Configuration
@EnableWebSecurity
public class SecurityConfig {
 @Bean PasswordEncoder passwordEncoder(){return new BCryptPasswordEncoder();}
 @Bean SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
  return http.csrf(csrf->csrf.disable()).cors(cors->cors.disable())
   .authorizeHttpRequests(auth->auth
    .requestMatchers("/api/auth/**","/api/ai/chat","/v3/api-docs/**","/swagger-ui/**","/swagger","/swagger-ui.html","/actuator/health","/error").permitAll()
    .requestMatchers(HttpMethod.GET,"/api/glasses/**","/api/brands/**","/api/eye-parts").permitAll()
    .requestMatchers(HttpMethod.POST,"/api/recommendations/**").permitAll()
    .requestMatchers(HttpMethod.GET,"/api/ai/**").authenticated()
    .requestMatchers("/api/admin/**").hasRole("ADMIN")
    .requestMatchers(HttpMethod.POST,"/api/glasses/**","/api/brands/**").hasRole("ADMIN")
    .requestMatchers(HttpMethod.PUT,"/api/glasses/**","/api/brands/**").hasRole("ADMIN")
    .requestMatchers(HttpMethod.DELETE,"/api/glasses/**","/api/brands/**").hasRole("ADMIN")
    .anyRequest().authenticated())
   // Not logged in (or session expired) -> 401, so the Angular interceptor can send the user to the login page; 403 stays for "wrong role".
   .exceptionHandling(e->e.authenticationEntryPoint(new org.springframework.security.web.authentication.HttpStatusEntryPoint(org.springframework.http.HttpStatus.UNAUTHORIZED)))
   .addFilterBefore(new SessionPrincipalFilter(),UsernamePasswordAuthenticationFilter.class)
   .build();
 }
 static class SessionPrincipalFilter extends OncePerRequestFilter {
  @Override protected void doFilterInternal(HttpServletRequest request,HttpServletResponse response,FilterChain chain)throws ServletException,IOException{
   HttpSession session=request.getSession(false);
   if(session!=null && org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication()==null){
    Object id=session.getAttribute("VC_USER_ID"), role=session.getAttribute("VC_USER_ROLE");
    if(id instanceof Long && role instanceof String r){
     var auth=new UsernamePasswordAuthenticationToken(id.toString(),null,List.of(new SimpleGrantedAuthority("ROLE_"+r)));
     org.springframework.security.core.context.SecurityContextHolder.getContext().setAuthentication(auth);
    }
   }
   chain.doFilter(request,response);
  }
 }
}
