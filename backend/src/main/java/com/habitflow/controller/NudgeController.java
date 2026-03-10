package com.habitflow.controller;

import com.habitflow.model.dto.response.ApiResponse;
import com.habitflow.model.dto.response.InsightResponse;
import com.habitflow.model.dto.response.NudgeResponse;
import com.habitflow.security.UserContext;
import com.habitflow.service.InsightService;
import com.habitflow.service.NudgeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class NudgeController {

    private final NudgeService nudgeService;
    private final InsightService insightService;
    private final UserContext userContext;

    /**
     * Generate fresh AI smart nudges based on user's habit data.
     * PRO/PREMIUM tier required.
     */
    @PostMapping("/nudges/generate")
    public ResponseEntity<ApiResponse<List<NudgeResponse>>> generateNudges() {
        String userId = this.userContext.getUserId();
        if (!this.userContext.canUseSmartNudges()) {
            return ResponseEntity.status(403)
                    .body(ApiResponse.error("Smart nudges require PRO or PREMIUM subscription"));
        }
        List<NudgeResponse> nudges = this.nudgeService.generateSmartNudges(userId);
        return ResponseEntity.ok(ApiResponse.success(nudges, "Nudges generated"));
    }

    /**
     * Get existing nudges (history).
     */
    @GetMapping("/nudges")
    public ResponseEntity<ApiResponse<List<NudgeResponse>>> getNudges() {
        String userId = this.userContext.getUserId();
        List<NudgeResponse> nudges = this.nudgeService.getNudges(userId);
        return ResponseEntity.ok(ApiResponse.success(nudges));
    }

    /**
     * Mark a nudge as acted on.
     */
    @PostMapping("/nudges/{nudgeId}/acted")
    public ResponseEntity<ApiResponse<Void>> markNudgeActedOn(@PathVariable String nudgeId) {
        String userId = this.userContext.getUserId();
        this.nudgeService.markActedOn(userId, nudgeId);
        return ResponseEntity.ok(ApiResponse.success(null, "Nudge marked as acted on"));
    }

    /**
     * Generate AI insights (habit correlations, trends).
     * PREMIUM tier required.
     */
    @PostMapping("/insights/generate")
    public ResponseEntity<ApiResponse<List<InsightResponse>>> generateInsights() {
        String userId = this.userContext.getUserId();
        if (!this.userContext.canUseMoodInsights()) {
            return ResponseEntity.status(403)
                    .body(ApiResponse.error("Insights require PREMIUM subscription"));
        }
        List<InsightResponse> insights = this.insightService.generateInsights(userId);
        return ResponseEntity.ok(ApiResponse.success(insights, "Insights generated"));
    }

    /**
     * Get existing insights (non-dismissed, non-expired).
     */
    @GetMapping("/insights")
    public ResponseEntity<ApiResponse<List<InsightResponse>>> getInsights() {
        String userId = this.userContext.getUserId();
        List<InsightResponse> insights = this.insightService.getInsights(userId);
        return ResponseEntity.ok(ApiResponse.success(insights));
    }

    /**
     * Dismiss an insight.
     */
    @PostMapping("/insights/{insightId}/dismiss")
    public ResponseEntity<ApiResponse<Void>> dismissInsight(@PathVariable String insightId) {
        String userId = this.userContext.getUserId();
        this.insightService.dismissInsight(userId, insightId);
        return ResponseEntity.ok(ApiResponse.success(null, "Insight dismissed"));
    }
}
