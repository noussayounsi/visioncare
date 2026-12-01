# Conception UML — VisionCare

Les diagrammes ci-dessous sont des propositions textuelles initiales. Codex peut les convertir en
PlantUML ou Mermaid, mais doit conserver les cardinalités et expliquer toute modification.

## 1. Acteurs et cas d'utilisation

- Visiteur : consulter la présentation et le catalogue public.
- Utilisateur : s'inscrire, se connecter, gérer son profil, consulter l'anatomie 3D, réaliser les
  tests indicatifs, gérer ses préférences, consulter le catalogue, obtenir des recommandations,
  converser avec l'assistant.
- Administrateur : gérer les marques et les lunettes, consulter les statistiques.
- Fournisseur IA externe : répondre aux demandes transmises par le backend.

```mermaid
flowchart LR
  Visitor[Visiteur] --> UC1[Consulter le catalogue]
  User[Utilisateur] --> UC2[Gérer son profil]
  User --> UC3[Explorer l'œil en 3D]
  User --> UC4[Réaliser un test indicatif]
  User --> UC5[Gérer ses préférences]
  User --> UC6[Obtenir des recommandations]
  User --> UC7[Dialoguer avec l'assistant IA]
  Admin[Administrateur] --> UC8[Gérer les marques]
  Admin --> UC9[Gérer les lunettes]
  Admin --> UC10[Consulter les statistiques]
  UC7 --> Backend[Backend VisionCare]
  Backend --> Provider[Fournisseur IA externe]
```

## 2. Diagramme de classes conceptuel

```mermaid
classDiagram
  class User {
    +Long id
    +String firstName
    +String lastName
    +String email
    +String passwordHash
    +Role role
    +Instant createdAt
  }
  class UserPreference {
    +Long id
    +Decimal minBudget
    +Decimal maxBudget
    +String preferredStyle
    +String preferredShape
    +String preferredMaterial
    +String preferredColor
    +String preferredBrand
  }
  class Brand {
    +Long id
    +String name
    +String country
    +String description
  }
  class Glasses {
    +Long id
    +String name
    +String reference
    +String description
    +Decimal priceTnd
    +GlassesType type
    +String frameShape
    +String material
    +String color
    +String style
    +String imageUrl
    +Boolean available
  }
  class VisualTest {
    +Long id
    +String code
    +String title
    +String description
    +TestType type
  }
  class TestAttempt {
    +Long id
    +Instant completedAt
    +Integer resultScore
    +String interpretation
  }
  class Recommendation {
    +Long id
    +Instant createdAt
    +Decimal budgetMax
  }
  class RecommendationItem {
    +Long id
    +Decimal compatibilityScore
    +String explanation
    +Integer position
  }
  class AIConversation {
    +Long id
    +String title
    +Instant createdAt
    +Instant updatedAt
  }
  class AIMessage {
    +Long id
    +MessageRole role
    +String content
    +Instant sentAt
  }
  class AIService {
    +sendMessage()
    +buildContext()
  }

  User "1" --> "0..1" UserPreference
  Brand "1" --> "0..*" Glasses
  User "1" --> "0..*" TestAttempt
  VisualTest "1" --> "0..*" TestAttempt
  User "1" --> "0..*" Recommendation
  Recommendation "1" *-- "1..*" RecommendationItem
  Glasses "1" --> "0..*" RecommendationItem
  User "1" --> "0..*" AIConversation
  AIConversation "1" *-- "0..*" AIMessage
  AIService ..> AIConversation
  AIService ..> AIMessage
```

## 3. Énumérations
- `Role`: `USER`, `ADMIN`
- `GlassesType`: `PRESCRIPTION`, `SUNGLASSES`
- `TestType`: `LETTER_READING`, `COMFORT_QUESTIONNAIRE`
- `MessageRole`: `USER`, `ASSISTANT`

## 4. Règles de modélisation
- `AIService` est une classe de service backend, pas une table.
- Une conversation appartient à un seul utilisateur.
- Un message appartient à une seule conversation.
- Chaque tentative appartient à un utilisateur et à un test.
- Le prix est un montant décimal positif en TND.
- Le score de recommandation est compris entre 0 et 100.
- Les résultats de test ne représentent pas un diagnostic médical.
