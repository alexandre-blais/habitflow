package com.habitflow.service;

import com.habitflow.exception.HabitLimitExceededException;
import com.habitflow.exception.ResourceNotFoundException;
import com.habitflow.model.dto.request.CompleteHabitRequest;
import com.habitflow.model.dto.request.CreateHabitRequest;
import com.habitflow.model.entity.Habit;
import com.habitflow.model.entity.HabitCompletion;
import com.habitflow.model.enums.SubscriptionTier;
import com.habitflow.repository.DynamoDbRepository;
import com.habitflow.util.DynamoDbKeyBuilder;
import com.habitflow.util.IdGenerator;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class HabitService {

    private final DynamoDbRepository repository;

    public Habit createHabit(String userId, CreateHabitRequest request, int maxHabits) {
        List<Habit> existingHabits = getHabits(userId);
        if (existingHabits.size() >= maxHabits) {
            throw new HabitLimitExceededException(maxHabits);
        }

        String habitId = IdGenerator.newHabitId();
        String now = Instant.now().toString();

        Habit habit = Habit.builder()
                .pk(DynamoDbKeyBuilder.userPk(userId))
                .sk(DynamoDbKeyBuilder.habitSk(habitId))
                .habitId(habitId)
                .userId(userId)
                .name(request.getName())
                .description(request.getDescription())
                .icon(request.getIcon())
                .color(request.getColor())
                .category(request.getCategory())
                .frequency(request.getFrequency())
                .customDays(request.getCustomDays())
                .timesPerWeek(request.getTimesPerWeek())
                .preferredTime(request.getPreferredTime() != null
                        ? LocalTime.parse(request.getPreferredTime()) : null)
                .smartNudgeEnabled(request.isSmartNudgeEnabled())
                .isActive(true)
                .currentStreak(0)
                .longestStreak(0)
                .totalCompletions(0)
                .createdAt(now)
                .updatedAt(now)
                .build();

        this.repository.putItem(habit, Habit.class);
        return habit;
    }

    public List<Habit> getHabits(String userId) {
        return this.repository.queryByPkAndSkPrefix(
                DynamoDbKeyBuilder.userPk(userId),
                DynamoDbKeyBuilder.habitPrefix(),
                Habit.class
        );
    }

    public Habit getHabit(String userId, String habitId) {
        return this.repository.getItem(
                DynamoDbKeyBuilder.userPk(userId),
                DynamoDbKeyBuilder.habitSk(habitId),
                Habit.class
        ).orElseThrow(() -> new ResourceNotFoundException("Habit", habitId));
    }

    public HabitCompletion completeHabit(String userId, String habitId, CompleteHabitRequest request) {
        Habit habit = getHabit(userId, habitId);
        String today = LocalDate.now().toString();
        String now = Instant.now().toString();

        HabitCompletion completion = HabitCompletion.builder()
                .pk(DynamoDbKeyBuilder.userPk(userId))
                .sk(DynamoDbKeyBuilder.completionSk(today, habitId))
                .habitId(habitId)
                .userId(userId)
                .date(today)
                .completedAt(now)
                .note(request.getNote())
                .moodBefore(request.getMoodBefore())
                .moodAfter(request.getMoodAfter())
                .triggerType(request.getTriggerType())
                .latitude(request.getLatitude())
                .longitude(request.getLongitude())
                .build();

        this.repository.putItem(completion, HabitCompletion.class);

        // Update streak
        habit.setCurrentStreak(habit.getCurrentStreak() + 1);
        habit.setTotalCompletions(habit.getTotalCompletions() + 1);
        if (habit.getCurrentStreak() > habit.getLongestStreak()) {
            habit.setLongestStreak(habit.getCurrentStreak());
        }
        habit.setUpdatedAt(now);
        this.repository.putItem(habit, Habit.class);

        return completion;
    }

    public List<HabitCompletion> getCompletions(String userId, String date) {
        return this.repository.queryByPkAndSkPrefix(
                DynamoDbKeyBuilder.userPk(userId),
                DynamoDbKeyBuilder.completionDatePrefix(date),
                HabitCompletion.class
        );
    }

    public List<HabitCompletion> getCompletionsRange(String userId, String startDate, String endDate) {
        return this.repository.queryByPkAndSkBetween(
                DynamoDbKeyBuilder.userPk(userId),
                DynamoDbKeyBuilder.completionSk(startDate, ""),
                DynamoDbKeyBuilder.completionSk(endDate, "~"),
                HabitCompletion.class
        );
    }

    public void deleteHabit(String userId, String habitId) {
        getHabit(userId, habitId); // verify exists
        this.repository.deleteItem(
                DynamoDbKeyBuilder.userPk(userId),
                DynamoDbKeyBuilder.habitSk(habitId),
                Habit.class
        );
    }
}
