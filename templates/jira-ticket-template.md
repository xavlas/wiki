<!--
Modèle de description de ticket Jira (story / tâche), prêt pour la traçabilité (voir install/TRACEABILITY.md).
Utilisation : coller dans la description du ticket (Jira Cloud convertit le Markdown collé), ou le définir
comme description par défaut du type de ticket (administrateur Jira, ou une automatisation
« Lors de la création → modifier la description »).
Champs personnalisés conseillés (à créer par l'administrateur Jira) :
  - « Spec – identifiant de page » (texte)    ex. 458752
  - « Spec – version » (nombre)               ex. 7
  - « Spec – exigences » (étiquettes)         ex. REQ-001, REQ-002
Sans champs personnalisés, la section « Spécification de référence » ci-dessous suffit.
-->

## Résumé

En tant que **<rôle>**, je veux **<action>** afin de **<bénéfice>**.

## Spécification de référence

| Champ | Valeur |
|---|---|
| Page Confluence | <titre de la page> |
| Identifiant de page | `<pageId>` |
| **Version de référence** | **v`<N>`** |
| Lien figé | `https://<site>.atlassian.net/wiki/pages/viewpage.action?pageId=<pageId>&pageVersion=<N>` |
| Exigences couvertes | REQ-001, REQ-002 |
| **À mettre dans chaque commit** | `Jira: <PROJ-123>` et `Spec: confluence:<pageId>@v<N>` |

> ⚠️ Ne pas mettre le lien de la page « vivante » : utiliser uniquement le lien figé ci-dessus.
> Si la spec change pendant le développement et que le changement est dans le périmètre, mettre à jour la
> **version de référence** ici, avec un commentaire qui résume le changement.

## Critères d'acceptation

Reprendre les critères de la spec (version de référence) en gardant leurs identifiants.

- [ ] **CA-001** (REQ-001) — Étant donné <contexte>, quand <action>, alors <résultat>.
- [ ] **CA-002** (REQ-002) — <…>

## Notes techniques

<Composants, API ou modules concernés. Le skill wiki-trace complètera avec les symboles réellement modifiés
(via codegraph).>

## Definition of Done – traçabilité

- [ ] Tous les commits portent `Jira:` et `Spec: confluence:<pageId>@v<N>`.
- [ ] La version de référence v`<N>` est exportée dans `vault/_raw/05_documents/confluence/<pageId>/v<N>.md`.
- [ ] `wiki-trace` affiche le statut **aligned** pour ce ticket.
- [ ] La version livrée (tag ou release) est renseignée dans le champ « Version corrigée » (Fix Version).

## Historique de la référence

| Date | Version de spec | Raison du changement | Par |
|---|---|---|---|
| <date> | v`<N>` | Version initiale | <@nom> |
