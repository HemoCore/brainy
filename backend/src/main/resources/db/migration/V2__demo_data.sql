-- =====================================================================
-- Données de démonstration
-- Insérées une seule fois par Flyway, à la création de la base.
-- =====================================================================

-- Domaines
INSERT INTO domain (id, name) VALUES
    (1, 'Développement web'),
    (2, 'Bases de données');

-- Compétences
INSERT INTO skill (id, name, description, domain_id) VALUES
    (1, 'HTML',       'Structurer le contenu d''une page web avec des balises.',              1),
    (2, 'CSS',        'Mettre en forme et disposer les éléments d''une page web.',             1),
    (3, 'JavaScript', 'Rendre une page web interactive avec le langage du navigateur.',        1),
    (4, 'TypeScript', 'Ajouter des types à JavaScript pour écrire un code plus fiable.',       1),
    (5, 'Angular',    'Construire des applications web avec le framework Angular.',            1),
    (6, 'Git',        'Versionner son code et travailler en équipe.',                          1),
    (7, 'SQL',        'Interroger et manipuler des données relationnelles.',                   2),
    (8, 'PostgreSQL', 'Concevoir et administrer une base PostgreSQL.',                         2);

-- Prérequis : (compétence, compétence prérequise)
INSERT INTO skill_prerequisite (skill_id, prerequisite_id) VALUES
    (2, 1),   -- CSS        nécessite HTML
    (3, 1),   -- JavaScript nécessite HTML
    (3, 2),   -- JavaScript nécessite CSS
    (4, 3),   -- TypeScript nécessite JavaScript
    (5, 4),   -- Angular    nécessite TypeScript
    (8, 7);   -- PostgreSQL nécessite SQL

-- Cours (un par compétence)
INSERT INTO course (id, title, content, skill_id) VALUES
    (1, 'Introduction à HTML',
        'HTML décrit la structure d''une page : titres, paragraphes, liens, images. Chaque élément est délimité par une balise ouvrante et une balise fermante.', 1),
    (2, 'Premiers pas en CSS',
        'CSS applique des styles aux éléments HTML grâce à des sélecteurs. On y définit les couleurs, les polices, les marges et la disposition.', 2),
    (3, 'Les bases de JavaScript',
        'JavaScript permet de réagir aux actions de l''utilisateur. Ce cours présente les variables, les fonctions et la manipulation du DOM.', 3),
    (4, 'Découvrir TypeScript',
        'TypeScript ajoute des types statiques à JavaScript. Les erreurs sont détectées avant l''exécution, ce qui rend le code plus sûr.', 4),
    (5, 'Angular : composants et services',
        'Une application Angular est composée de composants qui affichent l''interface et de services qui gèrent les données.', 5),
    (6, 'Bien démarrer avec Git',
        'Git enregistre l''historique d''un projet sous forme de commits. Les branches permettent de travailler en parallèle sans se gêner.', 6),
    (7, 'Les requêtes SQL',
        'SELECT, INSERT, UPDATE et DELETE sont les quatre instructions de base pour lire et modifier les données d''une table.', 7),
    (8, 'Prise en main de PostgreSQL',
        'PostgreSQL est un système de gestion de bases de données relationnelles. Ce cours montre comment créer une base, des tables et des index.', 8);

-- Utilisateur de test (utilisé à la place de l'authentification)
INSERT INTO app_user (id, name) VALUES
    (1, 'Utilisateur de test');

-- Aucune compétence connue ni objectif au départ :
-- ils sont choisis par l'apprenant dans l'application (US02 et US03).

-- Recaler les compteurs d'identifiants après les insertions avec id explicite,
-- pour que les prochaines insertions par l'application ne créent pas de doublon.
SELECT setval(pg_get_serial_sequence('domain', 'id'),   (SELECT MAX(id) FROM domain));
SELECT setval(pg_get_serial_sequence('skill', 'id'),    (SELECT MAX(id) FROM skill));
SELECT setval(pg_get_serial_sequence('course', 'id'),   (SELECT MAX(id) FROM course));
SELECT setval(pg_get_serial_sequence('app_user', 'id'), (SELECT MAX(id) FROM app_user));
