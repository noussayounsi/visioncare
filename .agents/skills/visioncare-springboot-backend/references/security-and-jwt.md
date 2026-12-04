# Sécurité JWT — implémentation de référence

## Dépendances
`spring-boot-starter-security`, `spring-boot-starter-oauth2-resource-server`, `spring-boot-starter-validation`, `springdoc-openapi-starter-webmvc-ui`, `flyway-core`, `flyway-database-postgresql`, `bucket4j-spring-boot-starter`.

## Configuration
```java
@Configuration @EnableMethodSecurity
class SecurityConfig {
  @Bean SecurityFilterChain chain(HttpSecurity http) throws Exception {
    return http
      .csrf(csrf -> csrf.disable())                    // routes mutantes protégées par Bearer, pas par cookie
      .cors(Customizer.withDefaults())
      .sessionManagement(s -> s.sessionCreationPolicy(STATELESS))
      .authorizeHttpRequests(a -> a
        .requestMatchers("/api/auth/**", "/api/eye-parts", "/api/glasses/**", "/v3/api-docs/**", "/swagger-ui/**").permitAll()
        .requestMatchers("/api/admin/**").hasRole("ADMIN")
        .requestMatchers("/actuator/health").permitAll()
        .anyRequest().authenticated())
      .oauth2ResourceServer(o -> o.jwt(j -> j.jwtAuthenticationConverter(rolesConverter())))
      .exceptionHandling(e -> e.authenticationEntryPoint(problem401()).accessDeniedHandler(problem403()))
      .build();
  }
  @Bean PasswordEncoder encoder() { return Argon2PasswordEncoder.defaultsForSpringSecurity_v5_8(); }
  private JwtAuthenticationConverter rolesConverter() {
    var gac = new JwtGrantedAuthoritiesConverter(); gac.setAuthoritiesClaimName("roles"); gac.setAuthorityPrefix("ROLE_");
    var c = new JwtAuthenticationConverter(); c.setJwtGrantedAuthoritiesConverter(gac); return c;
  }
}
```
Jeton : claims `sub` (user id), `roles`, `iat`, `exp` (15 min), `jti`. Signature **RS256** (clé privée en secret, publique exposée) ou HS256 avec secret ≥ 256 bits.

## Refresh rotatif
1. `login` → émet access + refresh (valeur aléatoire 256 bits, **hachée SHA-256** en base avec `family_id`, `expires_at`).
2. `refresh` → vérifie le haché, **invalide** l'ancien, émet une nouvelle paire (même `family_id`).
3. Réutilisation d'un refresh déjà consommé → révoquer toute la famille (vol probable).

## Matrice de tests d'accès (exemple)
| Route | anonyme | USER | ADMIN |
|---|---|---|---|
| GET /api/glasses | 200 | 200 | 200 |
| POST /api/tests/results | 401 | 201 | 201 |
| POST /api/admin/glasses | 401 | 403 | 201 |
