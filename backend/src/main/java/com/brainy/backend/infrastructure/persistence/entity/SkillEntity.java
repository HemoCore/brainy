package com.brainy.backend.infrastructure.persistence.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import java.util.HashSet;
import java.util.Set;

/**
 * Table "skill" : compétence, rattachée à un domaine.
 * Les prérequis sont stockés dans la table de jointure "skill_prerequisite".
 */
@Entity
@Table(name = "skill")
public class SkillEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(length = 1000)
    private String description;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "domain_id")
    private DomainEntity domain;

    @ManyToMany
    @JoinTable(
            name = "skill_prerequisite",
            joinColumns = @JoinColumn(name = "skill_id"),
            inverseJoinColumns = @JoinColumn(name = "prerequisite_id")
    )
    private Set<SkillEntity> prerequisites = new HashSet<>();

    protected SkillEntity() {
        // Constructeur vide exigé par JPA
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getDescription() {
        return description;
    }

    public DomainEntity getDomain() {
        return domain;
    }

    public Set<SkillEntity> getPrerequisites() {
        return prerequisites;
    }
}
