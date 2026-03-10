package com.habitflow.security;

import com.habitflow.model.enums.SubscriptionTier;
import lombok.Data;
import org.springframework.stereotype.Component;
import org.springframework.web.context.annotation.RequestScope;

/**
 * Request-scoped component that extracts user info from JWT claims.
 * This is the ONLY trusted source for user identity.
 *
 * Equivalent to ChronoCrew's TenantContext but user-scoped (no multi-tenancy).
 */
@Data
@Component
@RequestScope
public class UserContext {

    private String userId;          // from JWT subject
    private String email;           // from JWT email claim
    private SubscriptionTier tier;  // from custom:tier claim

    public boolean isPro() {
        return this.tier == SubscriptionTier.PRO || this.tier == SubscriptionTier.PREMIUM;
    }

    public boolean isPremium() {
        return this.tier == SubscriptionTier.PREMIUM;
    }

    public boolean canUseSmartNudges() {
        return isPro();
    }

    public boolean canUseMoodInsights() {
        return isPremium();
    }

    public int getMaxHabits() {
        return switch (this.tier) {
            case FREE -> 3;
            case PRO, PREMIUM -> Integer.MAX_VALUE;
        };
    }
}
