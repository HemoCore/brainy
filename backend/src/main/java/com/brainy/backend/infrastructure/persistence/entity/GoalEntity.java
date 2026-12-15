package com.brainy.backend.infrastructure.persistence.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;

/**
 * Table "goal" : objectif d'apprentissage d'un utilisateur.
 * Un seul objectif par utilisateur au Sprint 1 (contrainte unique sur user_id).
 */
@Entity
@Table(name = "goal")
public class GoalEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(optional = false)
    @JoinColumn(name = "user_id", unique = true)
    private UserEntity user;

    @ManyToOne(optional = false)
    @JoinColumn(name = "skill_id")
    private SkillEntity skill;

    protected GoalEntity() {
        // Constructeur vide exigé par JPA
    }

    public GoalEntity(UserEntity user, SkillEntity skill) {
        this.user = user;
        this.skill = skill;
    }

    public Long getId() {
        return id;
    }

    public UserEntity getUser() {
        return user;
    }

    public SkillEntity getSkill() {
        return skill;
    }

    public void changeSkill(SkillEntity skill) {
        this.skill = skill;
    }
}
