# Spécification de Fonctionnalité : Détection de Contenu Inapproprié

**Branche de Fonctionnalité** : `005-inappropriate-content`  
**Créée** : 19 décembre 2025  
**Statut** : Brouillon  
**Entrée Utilisateur** : "peux tu me creer un analyseur syntaxique pour identifier du langage inapproprié"

## Clarifications

### Session 19 décembre 2025

- Q: Portée du "langage inapproprié" → A: Jurons + Discours de haine + Harcèlement
- Q: Qui peut configurer les règles → A: Admins uniquement
- Q: Objectifs de précision/rappel → A: Équilibré (85% précision, 90% rappel)

## Scénarios Utilisateur et Tests *(obligatoire)*

### Historique Utilisateur 1 - Modération de Contenu (Priorité : P1)

En tant que modérateur de contenu ou administrateur de plateforme, j'ai besoin d'identifier automatiquement et de signaler le langage inapproprié dans le contenu généré par les utilisateurs.

**Pourquoi cette priorité** : Valeur essentielle de la fonctionnalité.

**Scénarios d'Acceptation** :

1. **Étant donné** qu'un utilisateur soumet un commentaire avec du langage inapproprié, **Quand** le système l'analyse, **Alors** le contenu est signalé.
2. **Étant donné** qu'un utilisateur soumet du contenu bénin, **Quand** le système l'analyse, **Alors** le contenu est approuvé.
3. **Étant donné** que le contenu contient un mélange de langage approprié et inapproprié, **Quand** le système l'analyse, **Alors** les portions inappropriées sont mises en évidence.

---

### Historique Utilisateur 2 - Filtrage en Temps Réel (Priorité : P2)

En tant qu'utilisateur final, je veux que le langage inapproprié soit filtré en temps réel.

**Pourquoi cette priorité** : Améliore l'expérience utilisateur.

**Scénarios d'Acceptation** :

1. **Étant donné** qu'un utilisateur envoie un message avec du langage inapproprié, **Quand** le système le traite, **Alors** le message est masqué.
2. **Étant donné** qu'un utilisateur envoie un message approprié, **Quand** le système le traite, **Alors** le message est livré non modifié.
3. **Étant donné** qu'un utilisateur envoie du contenu partiellement inapproprié, **Quand** le système le traite, **Alors** seules les mots inappropriés sont masqués.

---

### Historique Utilisateur 3 - Analytique (Priorité : P3)

En tant qu'administrateur, je veux des analyses sur le contenu inapproprié détecté.

---

### Cas Limites

- Comment le système gère-t-il le langage dépendant du contexte (ex: discussion académique de termes offensants) ?
- Contenu multilingue mélangé (français avec d'autres langues) ?
- Cas limites de l'argot qui peut être offensant dans certains contextes mais pas dans d'autres ?

## Exigences *(obligatoire)*

### Exigences Fonctionnelles

- **FR-001** : Le système DOIT détecter le langage inapproprié (jurons, discours de haine, harcèlement)
- **FR-002** : Le système DOIT signaler le contenu inapproprié
- **FR-003** : Le système DOIT supporter plusieurs langues
- **FR-004** : Le système DOIT enregistrer les violations
- **FR-005** : Le système DOIT fournir un mécanisme de configuration réservé aux administrateurs pour définir et mettre à jour les listes de termes inappropriés
- **FR-006** : Le système DOIT atteindre au moins 85% de précision et 90% de rappel pour la détection
- **FR-007** : Le système DOIT traiter le contenu et retourner les résultats dans 500ms en moyenne
- **FR-008** : Les utilisateurs DOIVENT recevoir une rétroaction claire
- **FR-009** : Le système DOIT conserver une piste d'audit
- **FR-010** : Le système DOIT supporter les règles d'exclusion

### Entités Clés

- **Contenu** : Le texte analysé
  - Attributs : texte, auteur, horodatage, langue, contexte
  
- **Violation** : Une instance de langage inapproprié détectée
  - Attributs : content_id, type_violation, langue_détectée, score_confiance, termes_signalés, horodatage
  
- **Action de Modération** : Réponse au contenu détecté
  - Attributs : violation_id, type_action, examinateur, horodatage, raison

## Critères de Succès *(obligatoire)*

### Résultats Mesurables

- **SC-001** : Le système détecte le contenu inapproprié avec au moins 85% de précision
- **SC-002** : Le système identifie au moins 90% du contenu réellement inapproprié (rappel)
- **SC-003** : Analyse en 500ms
- **SC-004** : Support de 1 langue majeur (francais)
- **SC-005** : 60% réduction du temps de modération
- **SC-006** : 40% moins de plaintes
- **SC-007** : Nouvelles violations détectables en 24 heures
- **SC-008** : Disponibilité de 99,9%

### Hypothèses

- Le "langage inapproprié" couvre les jurons, discours de haine et harcèlement ; le spam et le contenu explicitement sexuel sont exclus
- La configuration des listes de termes est effectuée exclusivement par les administrateurs
- Les cibles de précision/rappel (85%/90%) sont acceptables pour une modération assistée par humains
- Le système cible le contenu public généré par les utilisateurs (commentaires, publications, messages)
- Le système assiste les modérateurs humains, n'est pas un remplacement complet du jugement humain
- Analyse asynchrone pour opérations en masse, synchrone pour chat en temps réel
