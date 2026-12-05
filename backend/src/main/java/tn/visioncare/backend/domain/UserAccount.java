package tn.visioncare.backend.domain;

import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.time.Instant;

@Entity
@Table(name="users")
public class UserAccount {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @Column(name="first_name",nullable=false,length=80) private String firstName;
    @Column(name="last_name",nullable=false,length=80) private String lastName;
    @Column(nullable=false,unique=true) private String email;
    @Column(name="password_hash",nullable=false) private String passwordHash;
    @Enumerated(EnumType.STRING) @JdbcTypeCode(SqlTypes.NAMED_ENUM)
    @Column(nullable=false,columnDefinition="user_role") private UserRole role=UserRole.USER;
    @Column(name="birth_year") private Short birthYear;
    @Column(name="created_at",nullable=false,updatable=false) private Instant createdAt;
    @Column(name="updated_at",nullable=false) private Instant updatedAt;
    protected UserAccount(){}
    public UserAccount(String firstName,String lastName,String email,String passwordHash,UserRole role){
        this.firstName=firstName;this.lastName=lastName;this.email=email;this.passwordHash=passwordHash;this.role=role;
    }
    @PrePersist void created(){Instant now=Instant.now();createdAt=now;updatedAt=now;}
    @PreUpdate void updated(){updatedAt=Instant.now();}
    public Long getId(){return id;} public String getFirstName(){return firstName;} public String getLastName(){return lastName;}
    public String getEmail(){return email;} public String getPasswordHash(){return passwordHash;} public UserRole getRole(){return role;}
    public Short getBirthYear(){return birthYear;}
    public void updateProfile(String firstName,String lastName,String email,Short birthYear){
        this.firstName=firstName;this.lastName=lastName;this.email=email;this.birthYear=birthYear;
    }
}
