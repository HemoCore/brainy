package com.brainy.backend.infrastructure.persistence.migration;

import com.brainy.backend.domain.model.Account;
import com.brainy.backend.domain.model.Role;
import com.brainy.backend.domain.port.PasswordHasher;
import org.flywaydb.core.api.migration.BaseJavaMigration;
import org.flywaydb.core.api.migration.Context;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.sql.PreparedStatement;

/**
 * Migration Flyway en Java (version et description viennent du nom de la classe) :
 * le mot de passe est lu dans l'environnement puis chiffré, il n'apparaît donc pas dans le dépôt.
 */
@Component
public class V4__create_admin_account extends BaseJavaMigration {

    private static final int MIN_PASSWORD_LENGTH = 8;

    private final PasswordHasher passwordHasher;
    private final String email;
    private final String password;

    public V4__create_admin_account(PasswordHasher passwordHasher,
                                    @Value("${brainy.admin.email}") String email,
                                    @Value("${brainy.admin.password}") String password) {
        this.passwordHasher = passwordHasher;
        this.email = email;
        this.password = password;
    }

    @Override
    public void migrate(Context context) throws Exception {
        if (email.isBlank() || password.length() < MIN_PASSWORD_LENGTH) {
            throw new IllegalStateException("ADMIN_EMAIL and ADMIN_PASSWORD (at least " + MIN_PASSWORD_LENGTH
                    + " characters) must be set to create the administrator account, see .env.example");
        }
        String sql = "INSERT INTO app_user (first_name, last_name, email, password_hash, role) VALUES (?, ?, ?, ?, ?)";
        try (PreparedStatement statement = context.getConnection().prepareStatement(sql)) {
            statement.setString(1, "Admin");
            statement.setString(2, "Brainy");
            statement.setString(3, Account.normalizeEmail(email));
            statement.setString(4, passwordHasher.hash(password));
            statement.setString(5, Role.ADMIN.name());
            statement.executeUpdate();
        }
    }
}
