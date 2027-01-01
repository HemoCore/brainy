package com.brainy.backend.presentation.controller;

import com.brainy.backend.application.usecase.LogIn;
import com.brainy.backend.application.usecase.RegisterAccount;
import com.brainy.backend.presentation.dto.AccountDto;
import com.brainy.backend.presentation.dto.LoginRequest;
import com.brainy.backend.presentation.dto.LoginResponse;
import com.brainy.backend.presentation.dto.RegisterRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** Pas de déconnexion ici : le serveur ne garde pas de session, le front supprime son token. */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final RegisterAccount registerAccount;
    private final LogIn logIn;

    public AuthController(RegisterAccount registerAccount, LogIn logIn) {
        this.registerAccount = registerAccount;
        this.logIn = logIn;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public AccountDto register(@Valid @RequestBody RegisterRequest request) {
        return AccountDto.from(registerAccount.register(request.firstName(), request.lastName(),
                request.email(), request.password(), request.role()));
    }

    @PostMapping("/login")
    public LoginResponse logIn(@Valid @RequestBody LoginRequest request) {
        return LoginResponse.from(logIn.logIn(request.email(), request.password()));
    }
}
