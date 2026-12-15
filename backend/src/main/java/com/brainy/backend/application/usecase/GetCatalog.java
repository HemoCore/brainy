package com.brainy.backend.application.usecase;

import com.brainy.backend.application.exception.ResourceNotFoundException;
import com.brainy.backend.domain.model.Domain;
import com.brainy.backend.domain.model.Skill;
import com.brainy.backend.domain.port.DomainRepository;
import com.brainy.backend.domain.port.SkillRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class GetCatalog {

    private final DomainRepository domainRepository;
    private final SkillRepository skillRepository;

    public GetCatalog(DomainRepository domainRepository, SkillRepository skillRepository) {
        this.domainRepository = domainRepository;
        this.skillRepository = skillRepository;
    }

    public List<Domain> domains() {
        return domainRepository.findAll();
    }

    public List<Skill> skillsOfDomain(Long domainId) {
        if (!domainRepository.existsById(domainId)) {
            throw new ResourceNotFoundException("Domain " + domainId + " not found");
        }
        return skillRepository.findByDomainId(domainId);
    }
}
