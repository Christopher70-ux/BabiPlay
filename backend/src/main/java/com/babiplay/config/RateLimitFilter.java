package com.babiplay.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.time.Duration;
import java.util.HashMap;
import java.util.Map;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * Freine les essais de mot de passe et les fausses commandes en série, par adresse IP.
 * Les compteurs sont en mémoire : ils valent pour une seule instance de l'API.
 */
class RateLimitFilter extends OncePerRequestFilter {

    private static final int MAX_CALLS = 20;
    private static final long WINDOW = Duration.ofMinutes(10).toNanos();

    private final Map<String, Integer> calls = new HashMap<>();
    private long windowStart = System.nanoTime();

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        return !request.getMethod().equals("POST")
                || !(request.getRequestURI().equals("/api/auth/login") || request.getRequestURI().equals("/api/orders"));
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        if (allowed(request.getRequestURI() + " " + request.getRemoteAddr())) {
            chain.doFilter(request, response);
            return;
        }
        response.setStatus(429);
        response.setContentType("application/problem+json");
        response.setCharacterEncoding("UTF-8");
        response.getWriter().write("""
                {"status":429,"detail":"Trop d'essais en peu de temps. Réessayez dans quelques minutes."}""");
    }

    private synchronized boolean allowed(String key) {
        long now = System.nanoTime();
        if (now - windowStart > WINDOW) {
            calls.clear();
            windowStart = now;
        }
        return calls.merge(key, 1, Integer::sum) <= MAX_CALLS;
    }
}
