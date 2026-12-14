package com.brainy.backend.presentation.controller;

import com.brainy.backend.application.usecase.GetCatalog;
import com.brainy.backend.presentation.dto.DomainDto;
import com.brainy.backend.presentation.dto.SkillDto;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api")
public class CatalogController {

    private final GetCatalog getCatalog;

    public CatalogController(GetCatalog getCatalog) {
        this.getCatalog = getCatalog;
    }

    @GetMapping("/domains")
    public List<DomainDto> getDomains() {
        return getCatalog.domains().stream()
                .map(DomainDto::from)
                .toList();
    }

    @GetMapping("/domains/{id}/skills")
    public List<SkillDto> getSkillsOfDomain(@PathVariable Long id) {
        return getCatalog.skillsOfDomain(id).stream()
                .map(SkillDto::from)
                .toList();
    }
}
