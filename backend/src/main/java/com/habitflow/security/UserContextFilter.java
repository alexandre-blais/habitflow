package com.habitflow.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

/**
 * Extracts user info from JWT and populates UserContext.
 * Runs after Spring Security's JWT validation.
 */
@Component
@RequiredArgsConstructor
public class UserContextFilter extends OncePerRequestFilter {

    private final UserContext userContext;

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain) throws ServletException, IOException {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();

        if (auth != null && auth.getPrincipal() instanceof Jwt jwt) {
            this.userContext.setUserId(jwt.getSubject());
            this.userContext.setEmail(jwt.getClaimAsString("email"));

            String tier = jwt.getClaimAsString("custom:tier");
            if (tier != null) {
                this.userContext.setTier(
                    com.habitflow.model.enums.SubscriptionTier.valueOf(tier.toUpperCase())
                );
            } else {
                this.userContext.setTier(com.habitflow.model.enums.SubscriptionTier.FREE);
            }
        }

        filterChain.doFilter(request, response);
    }
}
