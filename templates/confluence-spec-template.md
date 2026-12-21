<!--
Modèle de page de spécification Confluence, prêt pour la traçabilité (voir install/TRACEABILITY.md).
Utilisation : créer la page dans Confluence, coller ce contenu (Confluence Cloud convertit le Markdown collé),
ou l'enregistrer comme modèle d'espace : Paramètres de l'espace > Apparence > Modèles.
Règles clés :
  - chaque exigence a un identifiant stable (REQ-001…) qui ne change jamais, même si le texte change ;
  - toute modification après validation ajoute une ligne au journal des versions ;
  - le numéro de version Confluence (Historique de la page) est celui que les tickets et commits citent.
-->

# [SPEC] <Domaine> – <Fonctionnalité>

| Champ | Valeur |
|---|---|
| **Identifiant de page** | `<pageId>` *(dans l'URL, ou ••• > Informations sur la page)* |
| **Statut** | Brouillon / En revue / **Validée pour développement** / Obsolète |
| **Version validée pour développement** | v`<N>` — `<date>` — validée par `<@PO>` |
| **Lien figé de la version validée** | `https://<site>.atlassian.net/wiki/pages/viewpage.action?pageId=<pageId>&pageVersion=<N>` |
| **Référence pour les commits** | `Spec: confluence:<pageId>@v<N>` |
| **Epic / tickets Jira** | `<PROJ-100>`, `<PROJ-123>` |
| **Responsable (PO / BA)** | `<@nom>` |
| **Référent technique** | `<@nom>` |

> ⚠️ Cette page est versionnée. Les tickets et les commits citent un **numéro de version**, pas la page.
> Après validation, toute modification doit être tracée dans le *Journal des versions* ci-dessous et
> signalée sur les tickets concernés.

## 1. Contexte et objectif

<Pourquoi cette fonctionnalité, pour qui, quel résultat attendu. 5 à 10 lignes.>

## 2. Périmètre

| Inclus | Exclu |
|---|---|
| <…> | <…> |

## 3. Exigences

Chaque exigence a un identifiant **stable**. Une exigence supprimée garde son identifiant, barré, avec la
version de suppression ; un identifiant n'est jamais réutilisé.

| ID | Exigence | Priorité | Ticket(s) | Depuis la version |
|---|---|---|---|---|
| REQ-001 | <Le système doit…> | Must | PROJ-123 | v3 |
| REQ-002 | <…> | Should | PROJ-124 | v5 |
| ~~REQ-003~~ | ~~<exigence supprimée>~~ | — | — | v3 → supprimée en v7 |

## 4. Règles de gestion

| ID | Règle | Exemple | Exigence liée |
|---|---|---|---|
| RG-001 | <Arrondi de la TVA à la ligne, au centime le plus proche> | <10,005 € → 10,01 €> | REQ-001 |

## 5. Données et interfaces

<Modèle de données, API, messages, écrans. Liens vers les schémas.>

## 6. Critères d'acceptation

| ID | Étant donné | Quand | Alors | Exigence |
|---|---|---|---|---|
| CA-001 | <contexte> | <action> | <résultat attendu> | REQ-001 |

## 7. Questions ouvertes

| # | Question | Responsable | Échéance | Réponse |
|---|---|---|---|---|
| 1 | <…> | <@nom> | <date> | <…> |

## 8. Journal des versions

À compléter **à chaque modification après la première validation**. La colonne « Impact » indique si les
tickets déjà développés doivent être repris : c'est elle qui permet à `wiki-trace` de qualifier une dérive.

| Version Confluence | Date | Auteur | Modification | Exigences touchées | Impact sur les tickets |
|---|---|---|---|---|---|
| v7 | <date> | <@nom> | Suppression de REQ-003 | REQ-003 | PROJ-125 à annuler |
| v5 | <date> | <@nom> | Ajout de REQ-002 | REQ-002 | Nouveau ticket PROJ-124 |
| v3 | <date> | <@nom> | **Validée pour développement** | REQ-001, REQ-003 | — |

## 9. Archivage pour la traçabilité

Pour chaque version citée par un ticket, exporter la version (Historique de la page > ouvrir la version >
Exporter) vers le wiki : `vault/_raw/05_documents/confluence/<pageId>/v<N>.md`.
