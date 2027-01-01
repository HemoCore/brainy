package com.brainy.backend.application.usecase;

import com.brainy.backend.domain.model.Account;
import com.brainy.backend.domain.model.Goal;
import com.brainy.backend.domain.model.Skill;
import com.brainy.backend.domain.model.User;
import com.brainy.backend.domain.port.AccountRepository;
import com.brainy.backend.domain.port.GoalRepository;
import com.brainy.backend.domain.port.SkillRepository;
import com.brainy.backend.domain.port.UserRepository;

import java.util.Collection;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

/**
 * Faux repositories en mémoire : les cas d'utilisation se testent sans base ni Spring.
 */
final class InMemoryRepositories {

    private InMemoryRepositories() {
    }

    static final class Users implements UserRepository {
        private final Map<Long, User> users = new HashMap<>();

        Users with(User user) {
            users.put(user.id(), user);
            return this;
        }

        @Override
        public Optional<User> findById(Long id) {
            return Optional.ofNullable(users.get(id));
        }

        @Override
        public User save(User user) {
            users.put(user.id(), user);
            return user;
        }
    }

    static final class Skills implements SkillRepository {
        private final Map<Long, Skill> skills = new HashMap<>();

        Skills with(Long id, String name) {
            skills.put(id, new Skill(id, name, "", 1L, Set.of()));
            return this;
        }

        Skills with(Skill skill) {
            skills.put(skill.id(), skill);
            return this;
        }

        @Override
        public List<Skill> findByDomainId(Long domainId) {
            return skills.values().stream().filter(skill -> skill.domainId().equals(domainId)).toList();
        }

        @Override
        public List<Skill> findAllById(Collection<Long> ids) {
            return ids.stream().map(skills::get).filter(skill -> skill != null).toList();
        }

        @Override
        public Optional<Skill> findById(Long id) {
            return Optional.ofNullable(skills.get(id));
        }

        @Override
        public List<Skill> findAll() {
            return List.copyOf(skills.values());
        }
    }

    static final class Goals implements GoalRepository {
        private final Map<Long, Goal> goalsByUser = new HashMap<>();

        Goals with(Goal goal) {
            goalsByUser.put(goal.userId(), goal);
            return this;
        }

        @Override
        public Optional<Goal> findByUserId(Long userId) {
            return Optional.ofNullable(goalsByUser.get(userId));
        }

        @Override
        public Goal save(Goal goal) {
            goalsByUser.put(goal.userId(), goal);
            return goal;
        }
    }

    static final class Accounts implements AccountRepository {
        private final Map<String, Account> accountsByEmail = new HashMap<>();

        @Override
        public boolean existsByEmail(String email) {
            return accountsByEmail.containsKey(email);
        }

        @Override
        public Optional<Account> findByEmail(String email) {
            return Optional.ofNullable(accountsByEmail.get(email));
        }

        @Override
        public Account create(Account account) {
            Account created = new Account((long) accountsByEmail.size() + 1, account.firstName(), account.lastName(),
                    account.email(), account.passwordHash(), account.role());
            accountsByEmail.put(created.email(), created);
            return created;
        }
    }
}
