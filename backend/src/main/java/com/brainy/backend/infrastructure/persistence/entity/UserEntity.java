package com.brainy.backend.infrastructure.persistence.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.Table;

import java.util.HashSet;
import java.util.Set;

/**
 * Table "app_user" ("user" est un mot réservé de PostgreSQL).
 * Les compétences déjà connues sont stockées dans la table de jointure "user_skill".
 */
@Entity
@Table(name = "app_user")
public class UserEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @ManyToMany
    @JoinTable(
            name = "user_skill",
            joinColumns = @JoinColumn(name = "user_id"),
            inverseJoinColumns = @JoinColumn(name = "skill_id")
    )
    private Set<SkillEntity> knownSkills = new HashSet<>();

    protected UserEntity() {
        // Constructeur vide exigé par JPA
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public Set<SkillEntity> getKnownSkills() {
        return knownSkills;
    }

    /**
     * Remplace toute la sélection : Hibernate met à jour la table "user_skill".
     */
    public void replaceKnownSkills(Set<SkillEntity> skills) {
        knownSkills.clear();
        knownSkills.addAll(skills);
    }
}
