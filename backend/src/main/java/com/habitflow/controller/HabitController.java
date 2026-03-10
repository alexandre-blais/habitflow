package com.habitflow.controller;

import com.habitflow.model.dto.request.CompleteHabitRequest;
import com.habitflow.model.dto.request.CreateHabitRequest;
import com.habitflow.model.dto.response.ApiResponse;
import com.habitflow.model.entity.Habit;
import com.habitflow.model.entity.HabitCompletion;
import com.habitflow.security.UserContext;
import com.habitflow.service.HabitService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/habits")
@RequiredArgsConstructor
public class HabitController {

    private final HabitService habitService;
    private final UserContext userContext;

    @PostMapping
    public ResponseEntity<ApiResponse<Habit>> createHabit(
            @RequestBody @Valid CreateHabitRequest request) {
        String userId = this.userContext.getUserId();
        int maxHabits = this.userContext.getMaxHabits();
        Habit habit = this.habitService.createHabit(userId, request, maxHabits);
        return ResponseEntity.ok(ApiResponse.success(habit, "Habit created"));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<Habit>>> getHabits() {
        String userId = this.userContext.getUserId();
        List<Habit> habits = this.habitService.getHabits(userId);
        return ResponseEntity.ok(ApiResponse.success(habits));
    }

    @GetMapping("/{habitId}")
    public ResponseEntity<ApiResponse<Habit>> getHabit(@PathVariable String habitId) {
        String userId = this.userContext.getUserId();
        Habit habit = this.habitService.getHabit(userId, habitId);
        return ResponseEntity.ok(ApiResponse.success(habit));
    }

    @PostMapping("/{habitId}/complete")
    public ResponseEntity<ApiResponse<HabitCompletion>> completeHabit(
            @PathVariable String habitId,
            @RequestBody CompleteHabitRequest request) {
        String userId = this.userContext.getUserId();
        HabitCompletion completion = this.habitService.completeHabit(userId, habitId, request);
        return ResponseEntity.ok(ApiResponse.success(completion, "Habit completed!"));
    }

    @GetMapping("/completions")
    public ResponseEntity<ApiResponse<List<HabitCompletion>>> getCompletions(
            @RequestParam String date) {
        String userId = this.userContext.getUserId();
        List<HabitCompletion> completions = this.habitService.getCompletions(userId, date);
        return ResponseEntity.ok(ApiResponse.success(completions));
    }

    @GetMapping("/completions/range")
    public ResponseEntity<ApiResponse<List<HabitCompletion>>> getCompletionsRange(
            @RequestParam String startDate,
            @RequestParam String endDate) {
        String userId = this.userContext.getUserId();
        List<HabitCompletion> completions = this.habitService.getCompletionsRange(userId, startDate, endDate);
        return ResponseEntity.ok(ApiResponse.success(completions));
    }

    @DeleteMapping("/{habitId}")
    public ResponseEntity<ApiResponse<Void>> deleteHabit(@PathVariable String habitId) {
        String userId = this.userContext.getUserId();
        this.habitService.deleteHabit(userId, habitId);
        return ResponseEntity.ok(ApiResponse.success(null, "Habit deleted"));
    }
}
