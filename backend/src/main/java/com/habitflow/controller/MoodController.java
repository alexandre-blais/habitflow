package com.habitflow.controller;

import com.habitflow.model.dto.request.LogMoodRequest;
import com.habitflow.model.dto.response.ApiResponse;
import com.habitflow.model.entity.MoodEntry;
import com.habitflow.security.UserContext;
import com.habitflow.service.MoodService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/mood")
@RequiredArgsConstructor
public class MoodController {

    private final MoodService moodService;
    private final UserContext userContext;

    @PostMapping
    public ResponseEntity<ApiResponse<MoodEntry>> logMood(
            @RequestBody @Valid LogMoodRequest request) {
        String userId = this.userContext.getUserId();
        MoodEntry entry = this.moodService.logMood(userId, request);
        return ResponseEntity.ok(ApiResponse.success(entry, "Mood logged"));
    }

    @GetMapping("/history")
    public ResponseEntity<ApiResponse<List<MoodEntry>>> getMoodHistory(
            @RequestParam String startDate,
            @RequestParam String endDate) {
        String userId = this.userContext.getUserId();
        List<MoodEntry> history = this.moodService.getMoodHistory(userId, startDate, endDate);
        return ResponseEntity.ok(ApiResponse.success(history));
    }
}
