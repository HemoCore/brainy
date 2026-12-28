-- =====================================================================
-- Comptes utilisateurs (US01) : identité, email unique, mot de passe chiffré et rôle.
-- Le compte administrateur est créé ensuite par la migration Java V4.
-- =====================================================================

-- L'utilisateur de test du Sprint 1 n'a ni email ni mot de passe : personne ne pourrait s'y connecter.
DELETE FROM goal WHERE user_id = 1;
DELETE FROM user_skill WHERE user_id = 1;
DELETE FROM app_user WHERE id = 1;

ALTER TABLE app_user
    DROP COLUMN name,
    ADD COLUMN first_name    VARCHAR(100) NOT NULL,
    ADD COLUMN last_name     VARCHAR(100) NOT NULL,
    ADD COLUMN email         VARCHAR(255) NOT NULL,
    ADD COLUMN password_hash VARCHAR(100) NOT NULL,
    ADD COLUMN role          VARCHAR(20)  NOT NULL,
    ADD CONSTRAINT uk_app_user_email UNIQUE (email),
    -- L'email est enregistré en minuscules : « A@x.fr » et « a@x.fr » sont le même compte.
    ADD CONSTRAINT ck_app_user_email_lowercase CHECK (email = lower(email)),
    ADD CONSTRAINT ck_app_user_role CHECK (role IN ('LEARNER', 'TRAINER', 'ADMIN'));
