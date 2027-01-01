# Brainy

Plateforme d’apprentissage adaptatif qui propose des parcours personnalisés selon les connaissances, les objectifs et le rythme de chaque utilisateur.

## Équipe
- Olfa
- Anes
- Xavier

## Technologies
- Back-end : Java, Spring Boot
- Front-end : Angular, TypeScript
- Base de données : PostgreSQL

## Organisation Git
- `main` : versions stables (démo de fin de sprint)
- `develop` : branche de développement
- Une branche par story, nommée avec la clé Jira (ex. `feature/BR-12-catalogue`)
- Pull Request vers `develop`, relue par un autre membre

## Documentation
Architecture, modèle de données et contrat d'API : voir [CONCEPTION.md](CONCEPTION.md).

## Prérequis

- JDK 25
- Node.js (version LTS) et Angular CLI : `npm install -g @angular/cli`
- Docker Desktop

## Lancer le projet

### 1. Base de données (PostgreSQL avec Docker)

Depuis la racine du projet :

```bash
docker compose up -d
```

### 2. Secrets locaux (une seule fois)

Depuis la racine du projet, copier `.env.example` en `.env` :

```bash
cp .env.example .env
```

Puis remplir `.env`. Ce fichier est ignoré par Git : **ne jamais committer de vraies valeurs, le dépôt est public.**

- `JWT_SECRET` : clé qui signe les tokens de connexion, au moins 32 caractères aléatoires.
  Pour en générer une : `openssl rand -base64 48` (disponible dans Git Bash sous Windows).
- `ADMIN_EMAIL` et `ADMIN_PASSWORD` : compte administrateur, créé au premier démarrage (8 caractères minimum).
  Les modifier ensuite ne change pas le compte déjà créé.

### 3. Back-end (Spring Boot)

```bash
cd backend
./mvnw spring-boot:run
```

L'API est disponible sur `http://localhost:8080/api`.
Au premier démarrage, Flyway crée les tables et insère les données de démonstration. Les données sont ensuite conservées d'un démarrage du back-end à l'autre.

### 4. Front-end (Angular)

```bash
cd frontend
npm install
ng serve
```

L'application est disponible sur `http://localhost:4200`.

### Arrêter le projet

```bash
docker compose stop
```

## Modifier le schéma de la base

**Toute modification du schéma passe par une nouvelle migration Flyway**, dans `backend/src/main/resources/db/migration`.

- Nom du fichier : `V<numéro>__<description>.sql`, avec le numéro suivant et deux tirets bas (ex. `V5__add_course_level.sql`).
- Ne jamais modifier une migration déjà fusionnée dans `develop` : Flyway refuse de démarrer si un script déjà exécuté a changé.
- Mettre à jour l'entité JPA dans la même Pull Request : au démarrage, Hibernate vérifie qu'elle correspond aux tables (`ddl-auto=validate`).
- Si deux branches ajoutent le même numéro, la deuxième fusionnée renumérote sa migration.

### Lancer les tests du back-end

`./mvnw test` utilise la base PostgreSQL locale et le fichier `.env`.

### Repartir d'une base vide

Nécessaire si la base date d'avant Flyway (erreur `Found non-empty schema(s) "public" but no schema history table`), ou pour retrouver les données de démonstration d'origine. **Toutes les données locales sont effacées** :

```bash
docker compose down -v
docker compose up -d
```
