# Conception — Sprint 1 

Ce document décrit l'architecture du back-end, le modèle de données et le contrat d'API du MVP.


**Langue** : tout le code est en anglais (classes, attributs, tables, colonnes, champs JSON, endpoints).
Seules les données affichées à l'utilisateur et la documentation sont en français.

## 1. Architecture du back-end

Le back-end suit une architecture hexagonale (ports et adaptateurs) dans `com.brainy.backend`.

| Couche | Package | Contenu |
| --- | --- | --- |
| Domaine | `domain.model` | Objets métier en Java pur (aucune annotation JPA ni Spring) |
| Domaine | `domain.port` | Interfaces des repositories (ports de sortie) |
| Domaine | `domain.service` | Logique métier pure, dont l'algorithme du parcours |
| Application | `application.usecase` | Un cas d'utilisation par action utilisateur |
| Infrastructure | `infrastructure.persistence.entity` | Entités JPA (tables) |
| Infrastructure | `infrastructure.persistence.springdata` | Interfaces Spring Data (`JpaRepository`) |
| Infrastructure | `infrastructure.persistence.adapter` | Implémentations des ports, avec `toDomain()` / `toEntity()` |
| Infrastructure | `infrastructure.persistence.migration` | Migrations Flyway écrites en Java |
| Infrastructure | `infrastructure.security` | Chiffrement des mots de passe (BCrypt) et tokens JWT |
| Infrastructure | `infrastructure.config` | Configuration technique (CORS, règles d'accès) |
| Présentation | `presentation.controller` | Endpoints REST |
| Présentation | `presentation.dto` | Objets JSON échangés avec Angular |

**Règle de dépendance** : présentation → application → domaine ← infrastructure.
Le domaine ne dépend de rien ; l'infrastructure implémente les ports du domaine.

**Convention de nommage** (exemple avec `Domain`, à reproduire pour chaque concept) :

| Rôle | Nom |
| --- | --- |
| Objet métier | `Domain` |
| Port | `DomainRepository` |
| Entité JPA | `DomainEntity` |
| Spring Data | `SpringDataDomainRepository` |
| Adaptateur | `JpaDomainRepository` |
| DTO | `DomainDto` |

**Classes prévues pour le Sprint 1** :

| Concept | Objet métier | Cas d'utilisation | Contrôleur |
| --- | --- | --- | --- |
| Catalogue (US04) | `Domain`, `Skill` | `GetCatalog` | `CatalogController` |
| Profil (US02) | `User` | `GetProfile`, `UpdateProfile` | `ProfileController` |
| Objectif (US03) | `Goal` | `GetGoal`, `SetGoal`  | `GoalController` |
| Parcours (US07) | `LearningPath` | `GenerateLearningPath` | `LearningPathController` |
| Cours (US08) | `Course` | `GetCourse` | `CourseController` |

L'algorithme du parcours est dans `domain.service.LearningPathGenerator`.
Le fil complet `GET /api/domains` sert d'exemple de référence pour toutes les couches.

## 2. Modèle de données

```text
                            skill_prerequisite
                        ┌────────────────────────┐
                        │ skill_id        (FK)   │
                        │ prerequisite_id (FK)   │
                        └───────────┬────────────┘
                                    │ *  (une compétence a des
                                    │ 1   compétences prérequises)
┌──────────────┐ 1    * ┌───────────┴────────────┐ 1    * ┌────────────────────┐
│ domain       ├────────┤ skill                  ├────────┤ course             │
├──────────────┤        ├────────────────────────┤        ├────────────────────┤
│ id           │        │ id                     │        │ id                 │
│ name         │        │ name                   │        │ title              │
└──────────────┘        │ description            │        │ content            │
                        │ domain_id (FK)         │        │ skill_id (FK)      │
                        └─────┬─────────────┬────┘        └────────────────────┘
                              │ 1           │ 1
                              │ *           │ *
┌─────────────────────────────┴──┐   ┌──────┴──────────────┐
│ user_skill                     │   │ goal                │
├────────────────────────────────┤   ├─────────────────────┤
│ user_id  (FK)                  │   │ id                  │
│ skill_id (FK)                  │   │ user_id  (FK)       │
└───────────────┬────────────────┘   │ skill_id (FK)       │
                │ *                  └──────┬──────────────┘
                │ 1                         │ 0..1
                │     ┌──────────────┐      │ 1
                └─────┤ app_user     ├──────┘
                      ├──────────────┤
                      │ id           │
                      │ first_name   │
                      │ last_name    │
                      │ email        │
                      │ password_hash│
                      │ role         │
                      └──────────────┘
```

Lecture : `1    *` signifie « un … pour plusieurs … ». Par exemple, un domaine contient plusieurs compétences, et un utilisateur a au plus un objectif (`0..1`).

| Table | Colonnes | Classe Java | Remarques |
| --- | --- | --- | --- |
| `domain` | `id`, `name` | `Domain` | Domaine d'apprentissage |
| `skill` | `id`, `name`, `description`, `domain_id` | `Skill` | Une compétence appartient à un domaine |
| `skill_prerequisite` | `skill_id`, `prerequisite_id` | — | Relation `@ManyToMany` de `Skill` vers elle-même |
| `course` | `id`, `title`, `content`, `skill_id` | `Course` | Contenu textuel pour le MVP |
| `app_user` | `id`, `first_name`, `last_name`, `email`, `password_hash`, `role` | `Account` (connexion), `User` (profil) | Email unique, en minuscules. Rôle : `LEARNER`, `TRAINER` ou `ADMIN` |
| `user_skill` | `user_id`, `skill_id` | — | Compétences déjà connues  |
| `goal` | `id`, `user_id`, `skill_id` | `Goal` | Un seul objectif par utilisateur au Sprint 1  |

La table des utilisateurs s'appelle `app_user` et non `user`, car `user` est un mot réservé de PostgreSQL :
dans `UserEntity`, utiliser `@Table(name = "app_user")`.

Le schéma et les données de démonstration sont créés par les migrations Flyway de
`src/main/resources/db/migration` (`V1__init.sql`, `V2__demo_data.sql`, `V3__user_accounts.sql`), exécutées une seule fois par base.
Le compte administrateur est créé par une migration Java (`V4__create_admin_account`), qui lit son mot de passe
dans l'environnement.
Hibernate ne modifie pas les tables : il vérifie qu'elles correspondent aux entités (`ddl-auto=validate`).
La règle à suivre pour changer le schéma est dans le [README](README.md#modifier-le-schéma-de-la-base).

## 3. Contrat d'API

URL de base : `http://localhost:8080/api`. Toutes les réponses sont en JSON.
`user` désigne l'utilisateur connecté, identifié par son token.

### US01 — Comptes et accès

`POST /auth/register` : crée un compte et renvoie `201 Created`. `role` vaut `LEARNER` ou `TRAINER`.
Mot de passe : 8 caractères minimum, 72 octets maximum (limite de BCrypt).

```json
{ "firstName": "Ada", "lastName": "Lovelace", "email": "ada@example.org", "password": "…", "role": "LEARNER" }
```

```json
{ "id": 3, "firstName": "Ada", "lastName": "Lovelace", "email": "ada@example.org", "role": "LEARNER" }
```

`POST /auth/login` : renvoie un token JWT valable 1 heure.

```json
{ "email": "ada@example.org", "password": "…" }
```

```json
{
  "token": "eyJ…",
  "expiresAt": "2027-01-01T10:00:00Z",
  "user": { "id": 3, "firstName": "Ada", "lastName": "Lovelace", "email": "ada@example.org", "role": "LEARNER" }
}
```

Le token contient l'id (`sub`), le rôle (`role`) et la date d'expiration (`exp`). Il est à renvoyer à chaque appel :
`Authorization: Bearer <token>`. Ne pas l'envoyer sur `/auth/**` : un token expiré y serait refusé.
Il n'y a pas d'endpoint de déconnexion : le front supprime le token.

Côté front (`core/auth`), le token et l'utilisateur sont gardés dans `localStorage` et exposés par `CurrentSession`.
`authInterceptor` ajoute le token aux appels de l'API. Sur une réponse `401`, il supprime la session et renvoie vers `/login`.

Chaque page a un guard dans `app.routes.ts` : `loggedOut` (connexion, inscription), `loggedIn` (catalogue, cours) ou
`hasRole('LEARNER')` (profil, objectif, parcours). Le menu de chaque rôle est dans `menu.ts`. Pour ajouter une page
formateur ou administrateur : une route avec `hasRole('TRAINER')` ou `hasRole('ADMIN')`, et une ligne dans ce menu.
Les guards ne servent qu'à l'affichage : c'est l'API qui protège les données.

| Chemin | Accès |
| --- | --- |
| `POST /auth/register`, `POST /auth/login` | Public |
| `/user/**` (profil, objectif, parcours) | `LEARNER` |
| `/trainer/**` | `TRAINER` |
| `/admin/**` | `ADMIN` |
| Tout le reste (catalogue, cours) | Tout utilisateur connecté |

### US04 — Catalogue

`GET /domains`

```json
[{ "id": 1, "name": "Développement web" }]
```

`GET /domains/{id}/skills`

```json
[{ "id": 3, "name": "JavaScript", "description": "Bases du langage", "prerequisiteIds": [1, 2] }]
```

###  Profil

`GET /user/skills` : compétences déjà connues.

```json
[{ "id": 1, "name": "HTML" }, { "id": 2, "name": "CSS" }]
```

`PUT /user/skills` : remplace la sélection et renvoie la nouvelle liste.

```json
{ "skillIds": [1, 2] }
```

### Objectif

`GET /user/goal` : renvoie l'objectif, ou `204 No Content` s'il n'y en a pas.

```json
{ "skillId": 5, "skillName": "Angular" }
```

`PUT /user/goal` : définit ou remplace l'objectif et le renvoie.

```json
{ "skillId": 5 }
```

###  Parcours

`GET /user/learning-path` : calcule le parcours à partir des compétences connues et de l'objectif.

```json
{
  "goal": { "id": 5, "name": "Angular" },
  "goalReached": false,
  "steps": [
    { "order": 1, "skillId": 3, "name": "JavaScript" },
    { "order": 2, "skillId": 4, "name": "TypeScript" },
    { "order": 3, "skillId": 5, "name": "Angular" }
  ]
}
```

Si aucun objectif n'est défini : `409 Conflict`. Si l'objectif est déjà atteint : `goalReached: true` et `steps` vide.

### US08 — Cours

`GET /skills/{id}/courses`

```json
[{ "id": 7, "title": "Introduction à JavaScript" }]
```

`GET /courses/{id}`

```json
{ "id": 7, "title": "Introduction à JavaScript", "content": "…", "skillId": 3 }
```

### Codes de réponse

Toutes les erreurs sont renvoyées au format `ProblemDetail` (champs `status`, `title`, `detail`).

| Code | Cas | Origine |
| --- | --- | --- |
| `204 No Content` | Aucun objectif défini (`GET /user/goal`) : ce n'est pas une erreur | `GetGoal` renvoie un `Optional` vide |
| `400 Bad Request` | Corps de requête invalide ou illisible (champ manquant, JSON mal formé) | `@Valid` sur les records de requête |
| `400 Bad Request` | Inscription avec le rôle `ADMIN` | `RoleNotAllowedException` |
| `401 Unauthorized` | Email ou mot de passe incorrect | `InvalidCredentialsException` |
| `401 Unauthorized` | Token absent, invalide ou expiré | `SecurityConfig` |
| `403 Forbidden` | Rôle insuffisant | `SecurityConfig` |
| `404 Not Found` | Domaine, compétence, cours ou utilisateur inexistant | `ResourceNotFoundException` |
| `409 Conflict` | Parcours demandé sans objectif défini | `GoalNotDefinedException` |
| `409 Conflict` | Email déjà utilisé à l'inscription | `EmailAlreadyUsedException` |
 