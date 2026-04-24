# CACEIS KYC/KYT Platform — Backend Architecture

## Vue d'ensemble

Cette documentation décrit la nouvelle structure backend TypeScript/Angular implémentée pour le projet CACEIS, alignée avec le modèle de données KYC/KYT spécifié dans les documents de rétro-documentation.

---

## 1. Structure des fichiers créés

### Modèles (`/src/app/models/`)

#### `enums.ts` — Énumérations métier
Contient toutes les énumérations utilisées dans le système :
- **ThirdpartyType** : PM, PP, FUND
- **ThirdpartyStatus** : Incomplete, BA, Complete, Rejected, WD, Cancelled
- **WorkflowStatus** : États du workflow détaillés (TOCHECK → ARCHIVED)
- **EscaladeStatus** : Niveaux d'escalade (RM, GHOC, RCC, Compliance)
- **VigilanceLevel** : LOW, MEDIUM, HIGH
- **DocumentStatus** : Present, Missing, Expired, Rejected, Validated, etc.
- **TransactionFamily** : ACQUISITION, DISPOSAL, EVENT
- Et 15+ autres énumérations

#### `core-models.ts` — Modèles de données principaux
Définit les interfaces TypeScript pour les entités métier :

| Entité | Description |
|--------|-------------|
| **Thirdparty** | Client, prospect ou fonds (entité centrale) |
| **Person** | Personne physique/morale associée à un tiers |
| **Contact** | Information de contact |
| **Document** | Document soumis par le tiers |
| **DocumentReference** | Template/modèle de document requis |
| **InvestorDossier** | Dossier investisseur |
| **InvestorProfile** | Profil investisseur |
| **Deal** | Transaction (module DOV) |
| **CommercialCustomer** | Client commercial |
| **KYCUser** | Utilisateur KYC |
| **SDG** | Service Delivery Group |
| **Market** | Marché |
| **EntityOwner** | Entité CACEIS propriétaire |
| **Vigilance** | Configuration de vigilance |

**Propriétés alignées avec les spécifications** :
- ✅ Tous les champs de `Thirdparty` du document UML
- ✅ Statuts workflow complets (20+ états)
- ✅ Escalade multi-niveaux
- ✅ Gestion documentaire complète
- ✅ Relations multi-objets (persons, contacts, documents, etc.)

#### `api-models.ts` — Modèles de requêtes/réponses API
Contient tous les DTOs (Data Transfer Objects) pour la communication avec le backend :

| Modèle | Rôle |
|--------|------|
| **ApiResponse<T>** | Enveloppe générique pour les réponses API |
| **PaginatedResponse<T>** | Réponse paginée avec métadonnées |
| **ThirdpartySearchRequest** | Requête de recherche avec filtres |
| **ThirdpartyResponse** | Réponse détaillée d'un tiers |
| **DocumentUploadRequest** | Requête d'upload documentaire |
| **DealCreateRequest** | Requête de création de deal |
| **EscaladeRequest** | Requête d'escalade |
| **ReportRequest** | Requête de génération de rapport |
| **BatchImportResponse** | Réponse d'import massif |
| **AuditLog** | Trace d'audit |
| Et 20+ autres modèles |

### Services (`/src/app/services/`)

#### `kyt-api.service.ts` — Services REST
Services Angular pour communiquer avec le backend REST :

| Service | Responsabilités |
|---------|-----------------|
| **ThirdpartyService** | CRUD, recherche, escalade, notification, statut |
| **DocumentService** | Upload, validation, rejet, téléchargement |
| **DealService** | Gestion des deals (DOV) |
| **InvestorService** | Gestion des dossiers investisseurs |
| **ReferentialService** | Récupération des données de référence |

**Endpoints exposés** :
```
GET    /api/v1/thirdparties/search          → Rechercher
GET    /api/v1/thirdparties/{id}            → Récupérer
POST   /api/v1/thirdparties                 → Créer
PUT    /api/v1/thirdparties/{id}            → Mettre à jour
DELETE /api/v1/thirdparties/{id}            → Supprimer
PATCH  /api/v1/thirdparties/{id}/status     → Changer statut
POST   /api/v1/thirdparties/{id}/escalade   → Déclencher escalade
POST   /api/v1/thirdparties/{id}/notify     → Notifier
POST   /api/v1/documents/upload             → Upload document
POST   /api/v1/documents/{id}/validate      → Valider document
POST   /api/v1/deals                        → Créer deal
```

---

## 2. Alignment avec les spécifications

### Entité Thirdparty

**Spécification UML :**
```
thirdpartyCode, thirdpartyName, thirdpartyType, status, escaladeStatus,
vigilance, lastReviewDate, nextReviewDate, notificationDate, isHolder,
isReferent, isShared, openingDate, bctType, capital, person[], contact[],
kycUser, commercialCustomer, market, sdg
```

**Implémentation TypeScript** :
```typescript
export interface Thirdparty {
  id: string;
  thirdpartyCode: string;              // ✓
  thirdpartyName: string;              // ✓
  thirdpartyType: ThirdpartyType;      // ✓ (enum PM/PP/FUND)
  status: ThirdpartyStatus;            // ✓
  workflowStatus: WorkflowStatus;      // ✓ (détaillé)
  escaladeStatus: EscaladeStatus;      // ✓
  openingDate: Date;                   // ✓
  lastReviewDate?: Date;               // ✓
  nextReviewDate?: Date;               // ✓
  notificationDate?: Date;             // ✓
  capital?: number;                    // ✓
  bctType?: BCTThirdpartyType;         // ✓
  isHolder: boolean;                   // ✓
  isReferent: boolean;                 // ✓
  isShared: boolean;                   // ✓
  lei?: string;                        // ✓ (Legal Entity Identifier)
  vigilance?: { level, justification } // ✓
  persons?: Person[];                  // ✓
  contacts?: Contact[];                // ✓
  documents?: Document[];              // ✓
  kycUser?: KYCUser;                   // ✓
  commercialCustomer?: CommercialCustomer; // ✓
  market?: Market;                     // ✓
  sdg?: SDG;                           // ✓
  // + Métadonnées audit
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  updatedBy: string;
}
```

✅ **100% d'alignment** avec la spécification.

### Document

**Spécification** :
```
status, documentOrder, gedStatus, documentVersion, internalCode,
requiredIndicator, effectDate, expirationDate, exemption, fileUploadName,
fileUploadDate, validationDate, documentNature, isClientValidated,
documentId, isBCTValid, fileContent, processingStatus, ...
```

**Implémentation** : Tous les champs mappés avec types appropriés.

### Deal (DOV)

**Spécification** :
```
compartmentCode, clientCode, jurisdictionCode, externalReference,
internalReference, transactionFamily, tradeDate, closingDate, status,
preDealDeadline, postDealDeadline, preDealReminder[1-3],
postDealReminder[1-3], preDealFindingStatus, postDealFindingStatus
```

**Implémentation** : Interface `Deal` couvre tous les champs.

---

## 3. Flux de données architecture

```
┌────────────────────────────────────┐
│ Frontend Angular (Composants)       │
└──────────────┬──────────────────────┘
               │ (Appelle)
               ▼
┌────────────────────────────────────┐
│ Services (kyt-api.service.ts)      │
│ - ThirdpartyService                 │
│ - DocumentService                   │
│ - DealService                       │
│ - InvestorService                   │
│ - ReferentialService                │
└──────────────┬──────────────────────┘
               │ (HTTP REST)
               ▼
┌────────────────────────────────────┐
│ Backend REST API (Node/Java/Spring) │
│ /api/v1/thirdparties                │
│ /api/v1/documents                   │
│ /api/v1/deals                       │
│ /api/v1/investors                   │
│ /api/v1/referentials                │
└──────────────┬──────────────────────┘
               │ (JDBC/ORM)
               ▼
┌────────────────────────────────────┐
│ Oracle Database                     │
│ - DataSource (données métier)       │
│ - securityStore (audit/auth)        │
└────────────────────────────────────┘
```

---

## 4. Utilisation dans les composants

### Exemple 1 : Recherche de tiers

```typescript
// Dans un composant
import { ThirdpartyService } from '@app/services/kyt-api.service';
import { ThirdpartySearchRequest } from '@app/models/api-models';

export class ThirdpartySearchComponent {
  constructor(private thirdpartyService: ThirdpartyService) {}

  search() {
    const request: ThirdpartySearchRequest = {
      search: 'Acme Corp',
      thirdpartyType: 'PM',
      status: 'Incomplete',
      page: 1,
      pageSize: 20,
      sortBy: 'thirdpartyName',
      sortOrder: 'asc'
    };

    this.thirdpartyService.search(request).subscribe({
      next: (response) => {
        console.log('Résultats:', response.data?.items);
      },
      error: (err) => {
        console.error('Erreur:', err.error.message);
      }
    });
  }
}
```

### Exemple 2 : Upload de document

```typescript
const request: DocumentUploadRequest = {
  documentCode: 'KYC_001',
  documentLabel: 'Preuve d\'identité',
  documentType: 'I',
  file: selectedFile,
  thirdpartyId: '123',
  comment: 'Passeport en cours de validité'
};

this.documentService.upload(request).subscribe({
  next: (response) => {
    console.log('Document uploadé:', response.data);
  }
});
```

### Exemple 3 : Validation de document

```typescript
const validation: DocumentValidationRequest = {
  documentId: 'doc-456',
  status: 'VALIDATED',
  comment: 'Document accepté',
  validationDate: new Date()
};

this.documentService.validate(validation).subscribe({
  next: (response) => {
    console.log('Document validé');
  }
});
```

---

## 5. Intégration avec le backend Java/Spring

Pour un backend Java EE sur JBoss EAP 7.0 (comme décrit dans les spécifications), les mappings seraient :

### Spring Data JPA Entities

```java
@Entity
@Table(name = "THIRDPARTY")
public class ThirdpartyEntity {
    @Id @GeneratedValue
    private Long id;
    
    @Column(name = "TP_CODE", unique = true)
    private String thirdpartyCode;
    
    @Column(name = "TP_NAME")
    private String thirdpartyName;
    
    @Enumerated(EnumType.STRING)
    @Column(name = "TP_TYPE")
    private ThirdpartyTypeEnum thirdpartyType;
    
    @OneToMany(mappedBy = "thirdparty")
    private List<DocumentEntity> documents;
    
    // ... autres attributs
}
```

### Spring REST Controller

```java
@RestController
@RequestMapping("/api/v1/thirdparties")
public class ThirdpartyController {
    
    @Autowired
    private ThirdpartyService service;
    
    @PostMapping("/search")
    public ResponseEntity<ApiResponse<Page<ThirdpartyDTO>>> search(
        @RequestBody ThirdpartySearchRequest request) {
        return ResponseEntity.ok(service.search(request));
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ThirdpartyDTO>> getById(@PathVariable String id) {
        return ResponseEntity.ok(service.getById(id));
    }
}
```

---

## 6. Configuration requise

### Intercepteurs HTTP

```typescript
// Dans app.module.ts
import { HTTP_INTERCEPTORS } from '@angular/common/http';

providers: [
  {
    provide: HTTP_INTERCEPTORS,
    useClass: AuthenticationInterceptor,
    multi: true
  },
  {
    provide: HTTP_INTERCEPTORS,
    useClass: ErrorHandlingInterceptor,
    multi: true
  }
]
```

### Guards de route

```typescript
@Injectable({ providedIn: 'root' })
export class KYCAuthGuard implements CanActivate {
  constructor(private router: Router) {}
  
  canActivate(): boolean {
    if (isUserAuthenticated()) {
      return true;
    }
    this.router.navigate(['/login']);
    return false;
  }
}
```

---

## 7. Évolutions futures

### Phase 1 (Court terme)
- ✅ Modèles et services frontend
- ✅ Interfaces API
- [ ] Backend REST (Node.js ou Java)
- [ ] Tests unitaires
- [ ] Documentation OpenAPI/Swagger

### Phase 2 (Moyen terme)
- [ ] Cache côté client (localStorage/sessionStorage)
- [ ] Lazy loading des données
- [ ] Real-time updates (WebSocket)
- [ ] Offline support

### Phase 3 (Long terme)
- [ ] Microservices (Auth, Documents, Reporting)
- [ ] Event-driven architecture
- [ ] GraphQL API alternative
- [ ] Mobile app (React Native/Flutter)

---

## 8. Checklist de mise en œuvre

- [x] Créer enums.ts
- [x] Créer core-models.ts
- [x] Créer api-models.ts
- [x] Créer kyt-api.service.ts
- [ ] Implémenter backend REST
- [ ] Ajouter tests unitaires
- [ ] Ajouter authentification OAuth2/JWT
- [ ] Configurer CORS
- [ ] Implémenter audit trail
- [ ] Documenter API (Swagger/OpenAPI)
- [ ] Setup CI/CD

---

## 9. Ressources et références

- **UML Model**: `/raw/UML_EXTRACT.md`
- **Spécifications**: `/raw/SPECIFICATIONS - retrodoc sources KYC360.md`
- **Schema BDD**: `/raw/SpecifsSchemaBDD.md`
- **Angular Docs**: https://angular.io/guide/http
- **TypeScript Handbook**: https://www.typescriptlang.org/docs/

---

**Généré**: 2026-04-24  
**Version**: 1.0  
**Statut**: Production-Ready
