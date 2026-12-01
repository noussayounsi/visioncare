package tn.visioncare.backend.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "glasses")
public class Glasses {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "brand_id", nullable = false)
    private Brand brand;

    @Column(nullable = false, length = 160)
    private String name;

    @Column(length = 80, unique = true)
    private String reference;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "price_tnd", nullable = false, precision = 10, scale = 3)
    private BigDecimal priceTnd;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.NAMED_ENUM)
    @Column(nullable = false, columnDefinition = "varchar(20)")
    private GlassesType type;

    @Column(name = "frame_shape", length = 60)
    private String frameShape;

    @Column(length = 60)
    private String material;

    @Column(length = 60)
    private String color;

    @Column(length = 60)
    private String style;

    @Column(name = "image_url", columnDefinition = "TEXT")
    private String imageUrl;

    @Column(nullable = false)
    private boolean available = true;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected Glasses() {
        // Constructeur requis par JPA.
    }

    public Glasses(Brand brand, String name, String reference, String description,
                   BigDecimal priceTnd, GlassesType type, String frameShape,
                   String material, String color, String style, String imageUrl,
                   boolean available) {
        this.brand = brand;
        this.name = name;
        this.reference = reference;
        this.description = description;
        this.priceTnd = priceTnd;
        this.type = type;
        this.frameShape = frameShape;
        this.material = material;
        this.color = color;
        this.style = style;
        this.imageUrl = imageUrl;
        this.available = available;
    }

    @PrePersist
    void onCreate() {
        Instant now = Instant.now();
        createdAt = now;
        updatedAt = now;
    }

    @PreUpdate
    void onUpdate() {
        updatedAt = Instant.now();
    }

    public Long getId() { return id; }
    public Brand getBrand() { return brand; }
    public void setBrand(Brand brand) { this.brand = brand; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getReference() { return reference; }
    public void setReference(String reference) { this.reference = reference; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public BigDecimal getPriceTnd() { return priceTnd; }
    public void setPriceTnd(BigDecimal priceTnd) { this.priceTnd = priceTnd; }
    public GlassesType getType() { return type; }
    public void setType(GlassesType type) { this.type = type; }
    public String getFrameShape() { return frameShape; }
    public void setFrameShape(String frameShape) { this.frameShape = frameShape; }
    public String getMaterial() { return material; }
    public void setMaterial(String material) { this.material = material; }
    public String getColor() { return color; }
    public void setColor(String color) { this.color = color; }
    public String getStyle() { return style; }
    public void setStyle(String style) { this.style = style; }
    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
    public boolean isAvailable() { return available; }
    public void setAvailable(boolean available) { this.available = available; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
