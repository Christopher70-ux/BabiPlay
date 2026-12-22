package com.babiplay.config;

import java.security.Principal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
class AuthController {

    record Me(String username) {
    }

    /** Dit qui est connecté (username nul sinon) et dépose au passage le cookie CSRF. */
    @GetMapping("/api/auth/me")
    Me me(Principal principal) {
        return new Me(principal == null ? null : principal.getName());
    }
}
