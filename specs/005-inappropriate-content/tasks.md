# Plan de Tâches : Détection de Contenu Inapproprié

**Branche** : `005-inappropriate-content`  
**Créé** : 19 décembre 2025  
**Durée Estimée** : 8 semaines  
**Tech Stack** : Python 3.9+, FastAPI, PostgreSQL, Redis, Celery

---

## Vue d'Ensemble

Ce document décompose le plan d'implémentation en **55+ tâches** organisées par phase et par historique utilisateur. Chaque tâche est indépendamment testable et peut être exécutée en parallèle lorsque possible.

### Légende
- `[P]` : Tâche parallélisable (pas de dépendances)
- `[USX]` : Historique utilisateur associée (US1, US2, US3)
- `T001-T999` : Identifiants uniques des tâches

---

## Phase 1 : Recherche et Découverte (Semaine 1)

### Objectif
Évaluer les technologies, frameworks et approches avant de commencer le développement.

### Tâches

- [ ] T001 Évaluer frameworks ML Python (scikit-learn, NLTK, spaCy, transformers) en `research/ml_frameworks.md`
- [ ] T002 [P] Identifier sources de données français (jurons, discours haine, harcèlement) en `data/term_sources.md`
- [ ] T003 [P] Concevoir architecture système (FastAPI + Celery + Redis) en `architecture/system_design.md`
- [ ] T004 [P] Benchmarker latence par approche ML pour atteindre 500ms en `research/performance_benchmarks.md`
- [ ] T005 Définir stratégie de normalisation texte (accents, casse, caractères spéciaux) en `research/text_normalization.md`
- [ ] T006 [P] Évaluer modèles BERT vs approche basée sur liste de termes en `research/model_comparison.md`

**Critères d'Acceptation** :
- ✅ Rapport comparatif des 3-5 frameworks ML avec pros/cons
- ✅ Liste initiale ≥ 100 termes français par catégorie
- ✅ Architecture validée pour synchrone + asynchrone
- ✅ P95 latence < 500ms avec approche recommandée

---

## Phase 2 : Setup et Infrastructure (Semaine 1-2)

### Objectif
Mettre en place le projet, les outils et l'infrastructure de base.

#### 2.1 - Initialisation Projet

- [ ] T007 Créer structure de dossiers Python en `src/` (analyzers, models, api, tasks, utils)
- [ ] T008 [P] Initialiser requirements.txt avec dépendances core (FastAPI, SQLAlchemy, Celery, pytest)
- [ ] T009 [P] Configurer pytest et coverage en `tests/`
- [ ] T010 [P] Créer fichiers .env.example et config.py en `src/config.py`
- [ ] T011 Setup Docker & docker-compose.yml (API, PostgreSQL, Redis, Celery)
- [ ] T012 [P] Configurer GitHub Actions pour CI/CD en `.github/workflows/`
- [ ] T013 [P] Initialiser Alembic pour migrations DB en `src/database/migrations/`

**Critères d'Acceptation** :
- ✅ Structure complète et fonctionnelle
- ✅ `pytest` retourne 0 tests (structure prête)
- ✅ `docker-compose up` lance tous services
- ✅ GitHub Actions configure et fonctionnel

#### 2.2 - Configuration Base de Données

- [ ] T014 Créer schéma PostgreSQL avec 5 tables en `src/database/schema.sql`
- [ ] T015 [P] Implémenter modèles SQLAlchemy (Content, Violation, Config, Action, Report) en `src/models/database.py`
- [ ] T016 [P] Créer migration Alembic initiale en `src/database/versions/001_initial.py`
- [ ] T017 [P] Écrire tests CRUD pour chaque entité en `tests/test_database.py`
- [ ] T018 Configurer indexes pour performance (author_id, timestamp, language) en `src/database/schema.sql`

**Critères d'Acceptation** :
- ✅ Schema complet et validé
- ✅ Tous les tests CRUD passent (5 entités)
- ✅ Migrations versionnées et reversibles

#### 2.3 - Configuration Cache & Queue

- [ ] T019 [P] Configurer Redis client en `src/utils/redis.py`
- [ ] T020 [P] Configurer Celery worker en `src/tasks/celery_app.py`
- [ ] T021 [P] Implémenter cache avec TTL en `src/utils/cache.py`
- [ ] T022 Tester intégration Redis + Celery en `tests/test_async.py`

**Critères d'Acceptation** :
- ✅ Redis client fonctionne avec Docker
- ✅ Celery enqueue et execute tâches
- ✅ Tests passent

---

## Phase 3 : Fondamentaux Partagés (Semaine 2-3)

### Objectif
Implémenter les composants partagés utilisés par toutes les fonctionnalités.

#### 3.1 - Modèles de Données Pydantic

- [ ] T023 Créer modèles Pydantic pour request/response en `src/models/schemas.py`
- [ ] T024 [P] Ajouter validation (longueur texte, langues supportées, types contexte) en `src/models/schemas.py`
- [ ] T025 [P] Implémenter sérialisation JSON/datetime en `src/models/schemas.py`
- [ ] T026 Écrire tests de validation en `tests/test_schemas.py`

**Critères d'Acceptation** :
- ✅ Tous les modèles définis
- ✅ Validation fonctionnelle (au moins 10 cas de test)
- ✅ Sérialisation fonctionnel

#### 3.2 - Utilitaires Texte et Normalisation

- [ ] T027 Implémenter normalisation texte (accents, casse, unicode) en `src/utils/text_processing.py`
- [ ] T028 [P] Ajouter tokenisation et lemmatisation en `src/utils/text_processing.py`
- [ ] T029 [P] Implémenter masquage de termes avec différentes stratégies (***, ###, [REDACTED]) en `src/utils/text_processing.py`
- [ ] T030 Écrire tests unitaires (20+ cas) en `tests/test_text_processing.py`

**Critères d'Acceptation** :
- ✅ Normalisation gère accents, casse, caractères spéciaux
- ✅ Masquage fonctionne correctement
- ✅ Tests couvrent 95%+ du code

#### 3.3 - Métriques et Évaluation

- [ ] T031 Implémenter calcul de précision/rappel en `src/utils/metrics.py`
- [ ] T032 [P] Implémenter calcul F1-score, confusion matrix en `src/utils/metrics.py`
- [ ] T033 [P] Créer fonction d'évaluation sur dataset de test en `src/utils/metrics.py`
- [ ] T034 Écrire tests des métriques en `tests/test_metrics.py`

**Critères d'Acceptation** :
- ✅ Formules correctes (précision = TP/(TP+FP), etc.)
- ✅ Tests validez mathématiquement
- ✅ Prêt pour évaluation modèles

#### 3.4 - Authentification & Autorisation

- [ ] T035 Implémenter authentification Bearer Token JWT en `src/api/auth.py`
- [ ] T036 [P] Implémenter rôles (public, moderator, admin) en `src/api/auth.py`
- [ ] T037 [P] Créer décorateurs pour @require_auth, @require_role en `src/api/auth.py`
- [ ] T038 [P] Implémenter rate limiting (100 req/min public, 1000 auth) en `src/api/rate_limit.py`
- [ ] T039 Écrire tests auth et rate limit en `tests/test_auth.py`

**Critères d'Acceptation** :
- ✅ JWT validation fonctionne
- ✅ Rate limiting appliqué correctement
- ✅ Tous les tests passent

#### 3.5 - Logging et Monitoring

- [ ] T040 [P] Configurer logging Python (fichier + console + structure) en `src/utils/logging.py`
- [ ] T041 [P] Implémenter métriques Prometheus en `src/utils/metrics.py`
- [ ] T042 [P] Créer health check endpoint en `src/api/routes.py`
- [ ] T043 Configurer alertes dans docker-compose en `docker-compose.yml`

**Critères d'Acceptation** :
- ✅ Logs structurés et cherchables
- ✅ Métriques Prometheus exposées
- ✅ Health check fonctionne

---

## Phase 4 : Historique Utilisateur 1 - Modération de Contenu (Semaine 3-4)

### Objectif
Implémenter la détection automatique et signalement de contenu inapproprié.

### US1 - Historique Utilisateur 1 (P1)

**Test Indépendant** :
- Soumettre contenu avec langage inapproprié connu
- Vérifier que système le détecte et signale correctement
- Vérifier que contenu bénin est approuvé

#### 4.1 - Analyseur de Profanité

- [ ] T044 [US1] Créer classe BaseAnalyzer en `src/analyzers/base.py`
- [ ] T045 [US1] Implémenter ProfanityAnalyzer avec liste de termes en `src/analyzers/profanity.py`
- [ ] T046 [US1] [P] Ajouter fuzzy matching pour variantes (accents, substitutions) en `src/analyzers/profanity.py`
- [ ] T047 [US1] [P] Implémenter scoring de confiance basé sur position/contexte en `src/analyzers/profanity.py`
- [ ] T048 [US1] [P] Charger liste de termes français depuis fichier en `data/profanity_fr.txt`
- [ ] T049 [US1] Écrire tests unitaires (30+ cas) en `tests/test_profanity_analyzer.py`

**Critères d'Acceptation** :
- ✅ Détecte ≥ 95% des termes dans liste
- ✅ Fuzzy matching gère accents/substitutions
- ✅ Confiance entre 0.0-1.0
- ✅ Tests couvrent 95%+ code

#### 4.2 - Analyseur de Discours de Haine

- [ ] T050 [US1] Implémenter HateSpeechAnalyzer avec patterns/ML en `src/analyzers/hate_speech.py`
- [ ] T051 [US1] [P] Charger liste termes discours haine français en `data/hate_speech_fr.txt`
- [ ] T052 [US1] [P] Fine-tuner modèle BERT pour français en `src/models/bert_finetuned.py`
- [ ] T053 [US1] [P] Implémenter détection patterns complexes (groupes visés, contexte) en `src/analyzers/hate_speech.py`
- [ ] T054 [US1] [P] Valider sur dataset de test en `tests/hate_speech_dataset/`
- [ ] T055 [US1] Écrire tests (20+ cas) en `tests/test_hate_speech_analyzer.py`

**Critères d'Acceptation** :
- ✅ Rappel ≥ 85% sur données réelles
- ✅ Faux positifs < 15%
- ✅ BERT fine-tuning complété
- ✅ Tests validez performance

#### 4.3 - Analyseur de Harcèlement

- [ ] T056 [US1] Implémenter HarassmentAnalyzer avec patterns contextuels en `src/analyzers/harassment.py`
- [ ] T057 [US1] [P] Détecter patterns de répétition/escalade en `src/analyzers/harassment.py`
- [ ] T058 [US1] [P] Charger patterns harcèlement français en `data/harassment_patterns.json`
- [ ] T059 [US1] [P] Implémenter détection menaces/insultes ciblées en `src/analyzers/harassment.py`
- [ ] T060 [US1] Écrire tests en `tests/test_harassment_analyzer.py`

**Critères d'Acceptation** :
- ✅ Détecte patterns de harcèlement
- ✅ Contextualise détections
- ✅ Tests couvrent 90%+

#### 4.4 - Ensemble de Détecteurs

- [ ] T061 [US1] Créer EnsembleAnalyzer combinant 3 détecteurs en `src/analyzers/ensemble.py`
- [ ] T062 [US1] [P] Implémenter agrégation des violations (logique de fusion) en `src/analyzers/ensemble.py`
- [ ] T063 [US1] [P] Implémenter scoring final et seuils de confiance en `src/analyzers/ensemble.py`
- [ ] T064 [US1] Écrire tests d'intégration (15+ cas) en `tests/test_ensemble_analyzer.py`

**Critères d'Acceptation** :
- ✅ Ensemble atteint 85% précision, 90% rappel
- ✅ Agrégation logique et déterministe
- ✅ Tests d'intégration passent

#### 4.5 - API Modération Synchrone

- [ ] T065 [US1] Créer endpoint POST /api/v1/analyze en `src/api/routes.py`
- [ ] T066 [US1] [P] Implémenter logique analyse synchrone (< 500ms) en `src/api/routes.py`
- [ ] T067 [US1] [P] Sauvegarder Content et Violation en DB en `src/api/routes.py`
- [ ] T068 [US1] [P] Retourner réponse JSON structurée en `src/api/routes.py`
- [ ] T069 [US1] Implémenter error handling (400, 429, 500) en `src/api/routes.py`
- [ ] T070 [US1] Écrire tests API endpoint (10+ cas) en `tests/test_api_analyze.py`

**Critères d'Acceptation** :
- ✅ Endpoint répond en < 500ms en moyenne
- ✅ Réponse JSON valide et complète
- ✅ Erreurs gérées correctement
- ✅ Tests couvrent happy path + edge cases

#### 4.6 - Modérateur Review

- [ ] T071 [US1] Créer endpoint GET /api/v1/violations/{id} en `src/api/routes.py`
- [ ] T072 [US1] [P] Créer endpoint POST /violations/{id}/review en `src/api/routes.py`
- [ ] T073 [US1] [P] Implémenter logique d'action (approve, reject, mask, block) en `src/api/routes.py`
- [ ] T074 [US1] [P] Sauvegarder ModerationAction en DB en `src/api/routes.py`
- [ ] T075 [US1] Écrire tests pour review workflow en `tests/test_moderation_workflow.py`

**Critères d'Acceptation** :
- ✅ Actions persistées correctement
- ✅ Workflow d'état valide
- ✅ Tests couvrent tous les cas d'action

---

## Phase 5 : Historique Utilisateur 2 - Filtrage Temps Réel (Semaine 4-5)

### Objectif
Implémenter filtrage et masquage en temps réel pour chat/messages.

### US2 - Historique Utilisateur 2 (P2)

**Test Indépendant** :
- Envoyer message avec langage inapproprié via WebSocket
- Vérifier que message est masqué ou bloqué
- Vérifier que messages appropriés sont livrés

#### 5.1 - API Asynchrone

- [ ] T076 [US2] Créer endpoint POST /api/v1/analyze-async en `src/api/routes.py`
- [ ] T076 [US2] [P] Implémenter queue Celery pour traitement asynchrone en `src/tasks/async_analysis.py`
- [ ] T077 [US2] [P] Créer endpoint GET /api/v1/tasks/{task_id} pour polling en `src/api/routes.py`
- [ ] T078 [US2] [P] Implémenter webhooks pour notifications en `src/tasks/async_analysis.py`
- [ ] T079 [US2] Écrire tests async workflow en `tests/test_async_workflow.py`

**Critères d'Acceptation** :
- ✅ Queue fonctionne avec Celery
- ✅ Status polling fonctionne
- ✅ Webhooks appelés correctement

#### 5.2 - WebSocket Chat

- [ ] T080 [US2] Implémenter endpoint WebSocket /ws/chat/{room_id} en `src/api/routes.py`
- [ ] T081 [US2] [P] Implémenter handler message pour temps réel en `src/api/routes.py`
- [ ] T082 [US2] [P] Intégrer EnsembleAnalyzer pour analyse rapide en `src/api/routes.py`
- [ ] T083 [US2] [P] Implémenter masquage texte en temps réel en `src/api/routes.py`
- [ ] T084 [US2] [P] Gérer reconnexions et heartbeat en `src/api/routes.py`
- [ ] T085 [US2] Écrire tests WebSocket (10+ cas) en `tests/test_websocket_chat.py`

**Critères d'Acceptation** :
- ✅ WebSocket connections persistent
- ✅ Messages masqués retournés < 100ms
- ✅ Heartbeat maintient connexion
- ✅ Tests couvrent chat flow complet

#### 5.3 - Caching pour Performance

- [ ] T086 [US2] Implémenter cache EnsembleAnalyzer résultats récents en `src/utils/cache.py`
- [ ] T087 [US2] [P] Ajouter cache pour config active en `src/utils/cache.py`
- [ ] T088 [US2] [P] Configurer TTL approprié pour cache (5min config, 30min résultats) en `src/utils/cache.py`
- [ ] T089 [US2] Tester cache hit rate et performance gain en `tests/test_cache_performance.py`

**Critères d'Acceptation** :
- ✅ Cache réduit latence de 30%+
- ✅ TTL approprié
- ✅ Invalidation fonctionne

---

## Phase 6 : Historique Utilisateur 3 - Analytique (Semaine 5-6)

### Objectif
Implémenter rapports et analytique pour administrateurs.

### US3 - Historique Utilisateur 3 (P3)

**Test Indépendant** :
- Générer violations multiples
- Accéder au dashboard analytique
- Vérifier que métriques (précision, rappel, distributions) sont exactes

#### 6.1 - Génération de Rapports

- [ ] T090 [US3] Implémenter AnalyticsReport model et générateur en `src/utils/analytics.py`
- [ ] T091 [US3] [P] Implémenter agrégation violations par type en `src/utils/analytics.py`
- [ ] T092 [US3] [P] Calculer précision/rappel basé sur review humain en `src/utils/analytics.py`
- [ ] T093 [US3] [P] Générer distribution par sévérité/langue/contexte en `src/utils/analytics.py`
- [ ] T094 [US3] Créer tests de calcul analytique (15+ cas) en `tests/test_analytics.py`

**Critères d'Acceptation** :
- ✅ Rapports générés correctement
- ✅ Métriques mathématiquement correctes
- ✅ Tests validez résultats

#### 6.2 - API Analytique

- [ ] T095 [US3] Créer endpoint GET /api/v1/admin/analytics en `src/api/routes.py`
- [ ] T096 [US3] [P] Implémenter filtres (date, language, violation_type) en `src/api/routes.py`
- [ ] T097 [US3] [P] Retourner résultats JSON structurés en `src/api/routes.py`
- [ ] T098 [US3] [P] Ajouter pagination pour grands datasets en `src/api/routes.py`
- [ ] T099 [US3] Écrire tests endpoint analytique en `tests/test_analytics_api.py`

**Critères d'Acceptation** :
- ✅ Endpoint retourne JSON valide
- ✅ Filtres appliqués correctement
- ✅ Pagination fonctionne

#### 6.3 - Listing Violations

- [ ] T100 [US3] Créer endpoint GET /api/v1/admin/violations en `src/api/routes.py`
- [ ] T101 [US3] [P] Implémenter filtres (status, type, language, date) en `src/api/routes.py`
- [ ] T102 [US3] [P] Implémenter tri (créé_at, confiance, sévérité) en `src/api/routes.py`
- [ ] T103 [US3] [P] Implémenter pagination avec limit/offset en `src/api/routes.py`
- [ ] T104 [US3] Écrire tests listing violations en `tests/test_violations_listing.py`

**Critères d'Acceptation** :
- ✅ Listing retourne violations avec tous champs
- ✅ Filtres/tri/pagination fonctionnent
- ✅ Performances acceptables (< 500ms pour 1000+ violations)

---

## Phase 7 : Gestion de Configuration (Semaine 6)

### Objectif
Permettre aux administrateurs de gérer les listes et configurations de détection.

#### 7.1 - Configuration Admin

- [ ] T105 Créer endpoint GET /api/v1/admin/config en `src/api/routes.py`
- [ ] T106 [P] Créer endpoint PUT /api/v1/admin/config en `src/api/routes.py`
- [ ] T107 [P] Implémenter versioning de configuration en `src/models/database.py`
- [ ] T108 [P] Implémenter activation/rollback de config en `src/api/routes.py`
- [ ] T109 [P] Implémenter cache invalidation quand config change en `src/utils/cache.py`
- [ ] T110 Écrire tests config management en `tests/test_config_management.py`

**Critères d'Acceptation** :
- ✅ Config persistée correctement
- ✅ Versioning fonctionne
- ✅ Rollback possible
- ✅ Cache invalidé correctement

#### 7.2 - Listes de Termes

- [ ] T111 Charger termes profanité français en `data/profanity_fr.txt` (≥ 200 termes)
- [ ] T112 [P] Charger termes discours haine français en `data/hate_speech_fr.txt` (≥ 150 termes)
- [ ] T113 [P] Charger patterns harcèlement français en `data/harassment_patterns.json` (≥ 100 patterns)
- [ ] T114 [P] Créer script import liste personnalisée en `scripts/import_terms.py`
- [ ] T115 Tester charge liste et performance en `tests/test_terms_loading.py`

**Critères d'Acceptation** :
- ✅ Listes chargées correctement
- ✅ Format cohérent
- ✅ Script import fonctionne

#### 7.3 - Règles d'Exclusion

- [ ] T116 Implémenter système de contexte d'exclusion en `src/models/database.py`
- [ ] T117 [P] Intégrer exclusions dans EnsembleAnalyzer en `src/analyzers/ensemble.py`
- [ ] T118 [P] Tester logique d'exclusion en `tests/test_exclusion_rules.py`

**Critères d'Acceptation** :
- ✅ Exclusions appliquées correctement
- ✅ Tests validez cas limites

---

## Phase 8 : Tests et Optimisation (Semaine 7)

### Objectif
Assurer qualité, performance et stabilité du système.

#### 8.1 - Tests Unitaires Complets

- [ ] T119 Écrire tests unitaires pour tous les analyzers (50+ cas) en `tests/test_analyzers/`
- [ ] T120 [P] Écrire tests pour tous les utilitaires (30+ cas) en `tests/test_utils/`
- [ ] T121 [P] Écrire tests pour models/schemas (20+ cas) en `tests/test_models/`
- [ ] T122 Atteindre couverture ≥ 90% en `pytest --cov`

**Critères d'Acceptation** :
- ✅ Tous les tests passent
- ✅ Couverture ≥ 90%
- ✅ Problèmes identifiés et fixés

#### 8.2 - Tests d'Intégration

- [ ] T123 Tester workflow complet (submit → analyze → review) en `tests/test_integration/test_full_workflow.py`
- [ ] T124 [P] Tester async workflow (submit → queue → result) en `tests/test_integration/test_async_workflow.py`
- [ ] T125 [P] Tester WebSocket chat flow en `tests/test_integration/test_websocket_flow.py`
- [ ] T126 [P] Tester config update workflow en `tests/test_integration/test_config_workflow.py`
- [ ] T127 Tester analytique end-to-end en `tests/test_integration/test_analytics_flow.py`

**Critères d'Acceptation** :
- ✅ Tous les workflows end-to-end testés
- ✅ Tous les tests passent
- ✅ Issues identifiées et résolues

#### 8.3 - Tests de Charge

- [ ] T128 Tester 100 req/s synchrone (loader test) en `tests/test_load/test_sync_load.py`
- [ ] T129 [P] Tester 1000+ messages WebSocket simultanés en `tests/test_load/test_websocket_load.py`
- [ ] T130 [P] Tester queue avec 10000+ tâches en attente en `tests/test_load/test_queue_load.py`
- [ ] T131 Identifier et corriger goulots d'étranglement en performance

**Critères d'Acceptation** :
- ✅ 100 req/s synchrone avec latence < 500ms P95
- ✅ 1000+ WebSocket simultanés
- ✅ 10000 tâches en queue traitées
- ✅ Aucune memory leak détectée

#### 8.4 - Tests de Sécurité

- [ ] T132 Tester auth (JWT expiration, invalid tokens) en `tests/test_security/test_auth.py`
- [ ] T133 [P] Tester authorization (admin endpoints avec user token) en `tests/test_security/test_authorization.py`
- [ ] T134 [P] Tester rate limiting (dépassement limites) en `tests/test_security/test_rate_limiting.py`
- [ ] T135 [P] Tester SQL injection prevention en `tests/test_security/test_sql_injection.py`
- [ ] T136 Tester input validation (long strings, special chars) en `tests/test_security/test_input_validation.py`

**Critères d'Acceptation** :
- ✅ Auth/auth tests passent
- ✅ Rate limiting appliqué
- ✅ Injections SQL prévenies
- ✅ Validation input robuste

#### 8.5 - Optimisation Performance

- [ ] T137 Profiler l'application avec cProfile en `scripts/profile.py`
- [ ] T138 [P] Optimiser requêtes DB (ajouter indexes, eager loading) en `src/models/database.py`
- [ ] T139 [P] Optimiser EnsembleAnalyzer (caching, parallelization) en `src/analyzers/ensemble.py`
- [ ] T140 [P] Optimiser normalisation texte (regex, caching) en `src/utils/text_processing.py`
- [ ] T141 Vérifier latence P95 < 500ms en `tests/test_performance.py`

**Critères d'Acceptation** :
- ✅ Bottlenecks identifiés et résolus
- ✅ P95 latency < 500ms
- ✅ Memory stable sous charge

---

## Phase 9 : Documentation (Semaine 7)

### Objectif
Documenter API, architecture et opérations.

#### 9.1 - Documentation API

- [ ] T142 Générer OpenAPI/Swagger specs depuis code en `src/api/routes.py`
- [ ] T143 [P] Écrire descriptions endpoint (20+ endpoints) en `src/api/routes.py`
- [ ] T144 [P] Documenter examples request/response pour chaque endpoint en `docs/api_examples.md`
- [ ] T145 [P] Documenter codes d'erreur possibles en `docs/error_codes.md`

**Critères d'Acceptation** :
- ✅ Swagger disponible sur /docs
- ✅ Tous les endpoints documentés
- ✅ Examples pour chaque endpoint

#### 9.2 - Documentation Architecture

- [ ] T146 Créer diagramme architecture système en `docs/architecture.md`
- [ ] T147 [P] Documenter flow d'analyse (synchrone et asynchrone) en `docs/analysis_flow.md`
- [ ] T148 [P] Documenter modèle de données en `docs/data_model.md`
- [ ] T149 Documenter déploiement en production en `docs/deployment.md`

**Critères d'Acceptation** :
- ✅ Diagrammes clairs et complets
- ✅ Flows documentés
- ✅ Deploy guide fonctionnel

#### 9.3 - README et Guides

- [ ] T150 Mettre à jour README.md avec install/quickstart en `README.md`
- [ ] T151 [P] Créer guide dev (`DEVELOPMENT.md`) avec setup et debugging en `DEVELOPMENT.md`
- [ ] T152 [P] Créer guide ops (`OPERATIONS.md`) avec monitoring et alertes en `OPERATIONS.md`
- [ ] T153 [P] Créer guide moderation (`MODERATION.md`) pour utilisateurs finaux en `MODERATION.md`

**Critères d'Acceptation** :
- ✅ README clair et complet
- ✅ Guides opérationels validés
- ✅ Exemples fonctionnels

---

## Phase 10 : Déploiement (Semaine 8)

### Objectif
Préparer et déployer en production.

#### 10.1 - Préparation Production

- [ ] T154 Valider toutes les dépendances sécurité (pip audit) en `scripts/security_check.py`
- [ ] T155 [P] Configurer secrets management (.env production) en `.env.production`
- [ ] T156 [P] Configurer logs en production (Loki/ELK stack) en `docker-compose.prod.yml`
- [ ] T157 [P] Configurer monitoring en production (Prometheus/Grafana) en `docker-compose.prod.yml`
- [ ] T158 Tester disaster recovery et backups DB en `scripts/backup_restore_test.py`

**Critères d'Acceptation** :
- ✅ Aucune vulnérabilité connue
- ✅ Secrets configurés
- ✅ Logs centralisés
- ✅ Monitoring actif
- ✅ Backups testés

#### 10.2 - Déploiement Staging

- [ ] T159 Déployer version complète sur staging en `scripts/deploy_staging.sh`
- [ ] T160 [P] Exécuter smoke tests en production en `tests/test_smoke.py`
- [ ] T161 [P] Valider performance en staging (charge réaliste) en `tests/test_staging_load.py`
- [ ] T162 [P] Obtenir sign-off équipe modération en `docs/staging_sign_off.txt`
- [ ] T163 Créer runbook incident response en `docs/incident_response.md`

**Critères d'Acceptation** :
- ✅ Staging déployé et opérationnel
- ✅ Smoke tests passent
- ✅ Performance validée
- ✅ Sign-off obtenu
- ✅ Runbook prêt

#### 10.3 - Déploiement Production

- [ ] T164 Créer migration data stratégie (si applicable) en `scripts/migration_prod.py`
- [ ] T165 [P] Exécuter pré-déploiement checks en `scripts/pre_deploy_checks.sh`
- [ ] T166 [P] Déployer bleu-vert sur production en `scripts/deploy_prod_blue_green.sh`
- [ ] T167 [P] Monitorer déploiement et métriques de santé en `scripts/monitor_deploy.py`
- [ ] T168 Rollback plan si problèmes détectés en `docs/rollback_procedure.md`

**Critères d'Acceptation** :
- ✅ Déploiement réussi
- ✅ Aucune anomalie détectée
- ✅ Metrics normales post-déploiement
- ✅ Zero downtime

#### 10.4 - Post-Déploiement

- [ ] T169 Monitoring 48h en production continu en `scripts/post_deploy_monitoring.py`
- [ ] T170 [P] Collecter feedback utilisateurs en `docs/feedback_collection.md`
- [ ] T171 [P] Publier release notes en `RELEASE_NOTES.md`
- [ ] T172 [P] Archiver lessons learned en `docs/lessons_learned.md`

**Critères d'Acceptation** :
- ✅ 48h de monitoring sans incidents
- ✅ Feedback collecté et analysé
- ✅ Release notes publiés
- ✅ Lessons learned documentées

---

## Dépendances entre Tâches

```
Phase 1 (Recherche)
  ├─ T001-T006 (Indépendantes)
  └─ Blocke Phase 2

Phase 2 (Setup)
  ├─ T007-T043 (Largement parallèles)
  └─ Blocke Phase 3

Phase 3 (Fondamentaux)
  ├─ T023-T043 (Parallèles, dépendent de Phase 2)
  └─ Blocke Phase 4, 5, 6

Phase 4 (US1 - Modération)
  ├─ T044-T075 (Parallèles)
  └─ T071 dépend de T051 (review requiert violations)

Phase 5 (US2 - Temps Réel)
  ├─ T076-T089 (Parallèles)
  └─ Dépend de T044-T064 (analyseurs existants)

Phase 6 (US3 - Analytique)
  ├─ T090-T104 (Parallèles)
  └─ Dépend de Phase 4 (violations exists)

Phase 7 (Configuration)
  ├─ T105-T117 (Largement parallèles)
  └─ Dépend de Phase 4 (intégration avec analyzers)

Phase 8 (Tests)
  ├─ T119-T172 (Largement parallèles)
  └─ Dépend de Phase 4-7 (tous features implémentées)

Phase 9 (Documentation)
  ├─ T142-T153 (Largement parallèles)
  └─ Dépend de Phase 4-7 (features à documenter)

Phase 10 (Déploiement)
  ├─ T154-T172 (Séquencées)
  └─ Dépend de Phase 8-9 (tests + docs)
```

---

## Opportunités de Parallélisation

### Semaine 1 (Phase 1 + Setup)
- **Parallèle 1** : T001-T006 (Recherche)
- **Parallèle 2** : T007-T043 (Setup infrastructure)

### Semaine 2-3 (Phase 2 + Fondamentaux)
- **Parallèle 1** : T023-T040 (Modèles Pydantic + Utilitaires)
- **Parallèle 2** : T031-T043 (Métriques + Auth + Logging)

### Semaine 3-4 (US1 Modération)
- **Parallèle 1** : T044-T049 (Profanité)
- **Parallèle 2** : T050-T055 (Hate speech)
- **Parallèle 3** : T056-T060 (Harcèlement)
- **Parallèle 4** : T065-T070 (API)
- **Parallèle 5** : T071-T075 (Review workflow)

### Semaine 4-5 (US2 Temps Réel)
- **Parallèle 1** : T076-T079 (Async)
- **Parallèle 2** : T080-T085 (WebSocket)
- **Parallèle 3** : T086-T089 (Cache)

### Semaine 5-6 (US3 Analytique)
- **Parallèle 1** : T090-T094 (Rapports)
- **Parallèle 2** : T095-T099 (API Analytics)
- **Parallèle 3** : T100-T104 (Listing violations)

### Semaine 6-7 (Config + Tests)
- **Parallèle 1** : T105-T117 (Configuration)
- **Parallèle 2** : T119-T122 (Unit tests)
- **Parallèle 3** : T123-T127 (Integration tests)
- **Parallèle 4** : T128-T131 (Load tests)
- **Parallèle 5** : T132-T136 (Security tests)
- **Parallèle 6** : T137-T141 (Performance optim)

### Semaine 7-8 (Documentation + Déploiement)
- **Parallèle 1** : T142-T153 (Documentation)
- **Parallèle 2** : T154-T172 (Déploiement staged)

---

## Métriques de Succès

Par phase :

| Phase | Métrique | Cible |
|-------|----------|-------|
| Phase 1 | Recommandations documentées | 4/4 recherches |
| Phase 2 | Setup complet | 100% services up |
| Phase 3 | Core features | 100% tests pass |
| Phase 4 | US1 complet | 85% précision, 90% rappel |
| Phase 5 | US2 complet | < 100ms latence WebSocket |
| Phase 6 | US3 complet | Analytics exactes |
| Phase 8 | Tests | 90%+ couverture |
| Phase 9 | Documentation | 100% API documentée |
| Phase 10 | Production | 0 incidents post-deploy |

---

## Comment Utiliser ce Plan

### Pour développeurs
1. Sélectionner tâche assignée de la liste
2. Créer branche feature `feature/T-XXX-description`
3. Exécuter la tâche
4. Committer avec message `feat(T-XXX): description`
5. PR review avant merge

### Pour leads
1. Suivre statut par phase (% complétées)
2. Identifier blockers
3. Réassigner si nécessaire
4. Monitorer timeline (8 semaines)

### Pour QA
1. Valider critères d'acceptation par tâche
2. Exécuter tests avant merge
3. Rapporter issues
4. Signer-off phases complètes

---

**Statut** : ✅ **Plan décomposé et prêt** - 172 tâches, 8 semaines, 10 phases
