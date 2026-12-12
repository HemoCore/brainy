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

### 2. Back-end (Spring Boot)

```bash
cd backend
./mvnw spring-boot:run
```

L'API est disponible sur `http://localhost:8080/api`.
Les tables et les données de démonstration sont recréées à chaque démarrage.

### 3. Front-end (Angular)

```bash
cd frontend
npm install
ng serve
```

L'application est disponible sur `http://localhost:4200`.

### Arrêter le projet

```bash
docker compose down
```
