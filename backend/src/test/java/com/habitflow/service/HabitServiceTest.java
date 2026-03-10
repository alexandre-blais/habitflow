package com.habitflow.service;

import com.habitflow.exception.HabitLimitExceededException;
import com.habitflow.exception.ResourceNotFoundException;
import com.habitflow.model.dto.request.CompleteHabitRequest;
import com.habitflow.model.dto.request.CreateHabitRequest;
import com.habitflow.model.entity.Habit;
import com.habitflow.model.entity.HabitCompletion;
import com.habitflow.model.enums.HabitCategory;
import com.habitflow.model.enums.HabitFrequency;
import com.habitflow.repository.DynamoDbRepository;
import com.habitflow.util.DynamoDbKeyBuilder;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class HabitServiceTest {

    @Mock
    private DynamoDbRepository repository;

    @InjectMocks
    private HabitService habitService;

    private static final String USER_ID = "user-123";
    private static final String HABIT_ID = "hab-abc12345";

    @Test
    void shouldCreateHabitSuccessfully() {
        // Given
        CreateHabitRequest request = CreateHabitRequest.builder()
                .name("Méditer 10 minutes")
                .category(HabitCategory.MINDFULNESS)
                .frequency(HabitFrequency.DAILY)
                .icon("🧘")
                .color("#6366F1")
                .smartNudgeEnabled(true)
                .build();

        when(repository.queryByPkAndSkPrefix(anyString(), anyString(), eq(Habit.class)))
                .thenReturn(List.of());

        // When
        Habit result = habitService.createHabit(USER_ID, request, 3);

        // Then
        assertThat(result.getName()).isEqualTo("Méditer 10 minutes");
        assertThat(result.getCategory()).isEqualTo(HabitCategory.MINDFULNESS);
        assertThat(result.isActive()).isTrue();
        assertThat(result.getCurrentStreak()).isZero();
        assertThat(result.getPk()).isEqualTo(DynamoDbKeyBuilder.userPk(USER_ID));
        verify(repository).putItem(any(Habit.class), eq(Habit.class));
    }

    @Test
    void shouldThrowWhenHabitLimitExceeded() {
        // Given: user already has 3 habits (FREE tier limit)
        when(repository.queryByPkAndSkPrefix(anyString(), anyString(), eq(Habit.class)))
                .thenReturn(List.of(
                        Habit.builder().habitId("h1").build(),
                        Habit.builder().habitId("h2").build(),
                        Habit.builder().habitId("h3").build()
                ));

        CreateHabitRequest request = CreateHabitRequest.builder()
                .name("Too many")
                .category(HabitCategory.HEALTH)
                .frequency(HabitFrequency.DAILY)
                .build();

        // When/Then
        assertThatThrownBy(() -> habitService.createHabit(USER_ID, request, 3))
                .isInstanceOf(HabitLimitExceededException.class)
                .hasMessageContaining("3");
    }

    @Test
    void shouldGetHabitsForUser() {
        // Given
        List<Habit> habits = List.of(
                Habit.builder().habitId("h1").name("Exercise").build(),
                Habit.builder().habitId("h2").name("Read").build()
        );
        when(repository.queryByPkAndSkPrefix(
                DynamoDbKeyBuilder.userPk(USER_ID),
                DynamoDbKeyBuilder.habitPrefix(),
                Habit.class
        )).thenReturn(habits);

        // When
        List<Habit> result = habitService.getHabits(USER_ID);

        // Then
        assertThat(result).hasSize(2);
        assertThat(result.get(0).getName()).isEqualTo("Exercise");
    }

    @Test
    void shouldThrowWhenHabitNotFound() {
        // Given
        when(repository.getItem(anyString(), anyString(), eq(Habit.class)))
                .thenReturn(Optional.empty());

        // When/Then
        assertThatThrownBy(() -> habitService.getHabit(USER_ID, "nonexistent"))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("nonexistent");
    }

    @Test
    void shouldCompleteHabitAndUpdateStreak() {
        // Given
        Habit habit = Habit.builder()
                .pk(DynamoDbKeyBuilder.userPk(USER_ID))
                .sk(DynamoDbKeyBuilder.habitSk(HABIT_ID))
                .habitId(HABIT_ID)
                .userId(USER_ID)
                .name("Exercise")
                .currentStreak(5)
                .longestStreak(10)
                .totalCompletions(30)
                .build();

        when(repository.getItem(
                DynamoDbKeyBuilder.userPk(USER_ID),
                DynamoDbKeyBuilder.habitSk(HABIT_ID),
                Habit.class
        )).thenReturn(Optional.of(habit));

        CompleteHabitRequest request = CompleteHabitRequest.builder()
                .triggerType("MANUAL")
                .moodBefore(3)
                .moodAfter(4)
                .build();

        // When
        HabitCompletion result = habitService.completeHabit(USER_ID, HABIT_ID, request);

        // Then
        assertThat(result.getHabitId()).isEqualTo(HABIT_ID);
        assertThat(result.getTriggerType()).isEqualTo("MANUAL");
        assertThat(result.getMoodBefore()).isEqualTo(3);

        // Verify streak was updated
        assertThat(habit.getCurrentStreak()).isEqualTo(6);
        assertThat(habit.getTotalCompletions()).isEqualTo(31);
        assertThat(habit.getLongestStreak()).isEqualTo(10); // didn't beat best

        verify(repository).putItem(any(HabitCompletion.class), eq(HabitCompletion.class));
        verify(repository).putItem(habit, Habit.class); // updated habit
    }

    @Test
    void shouldUpdateLongestStreakWhenBeaten() {
        // Given: current streak about to beat longest
        Habit habit = Habit.builder()
                .pk(DynamoDbKeyBuilder.userPk(USER_ID))
                .sk(DynamoDbKeyBuilder.habitSk(HABIT_ID))
                .habitId(HABIT_ID)
                .userId(USER_ID)
                .name("Meditate")
                .currentStreak(9)
                .longestStreak(9)
                .totalCompletions(50)
                .build();

        when(repository.getItem(anyString(), anyString(), eq(Habit.class)))
                .thenReturn(Optional.of(habit));

        CompleteHabitRequest request = CompleteHabitRequest.builder()
                .triggerType("NUDGE")
                .build();

        // When
        habitService.completeHabit(USER_ID, HABIT_ID, request);

        // Then
        assertThat(habit.getCurrentStreak()).isEqualTo(10);
        assertThat(habit.getLongestStreak()).isEqualTo(10); // updated!
    }

    @Test
    void shouldDeleteHabit() {
        // Given
        Habit habit = Habit.builder().habitId(HABIT_ID).build();
        when(repository.getItem(anyString(), anyString(), eq(Habit.class)))
                .thenReturn(Optional.of(habit));

        // When
        habitService.deleteHabit(USER_ID, HABIT_ID);

        // Then
        verify(repository).deleteItem(
                DynamoDbKeyBuilder.userPk(USER_ID),
                DynamoDbKeyBuilder.habitSk(HABIT_ID),
                Habit.class
        );
    }

    @Test
    void shouldNotDeleteNonExistentHabit() {
        // Given
        when(repository.getItem(anyString(), anyString(), eq(Habit.class)))
                .thenReturn(Optional.empty());

        // When/Then
        assertThatThrownBy(() -> habitService.deleteHabit(USER_ID, "nonexistent"))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    void shouldIsolateUserData() {
        // Given: habits exist for user-A
        String userA = "user-A";
        String userB = "user-B";

        when(repository.queryByPkAndSkPrefix(
                DynamoDbKeyBuilder.userPk(userA),
                DynamoDbKeyBuilder.habitPrefix(),
                Habit.class
        )).thenReturn(List.of(Habit.builder().habitId("h1").build()));

        when(repository.queryByPkAndSkPrefix(
                DynamoDbKeyBuilder.userPk(userB),
                DynamoDbKeyBuilder.habitPrefix(),
                Habit.class
        )).thenReturn(List.of());

        // When
        List<Habit> userAHabits = habitService.getHabits(userA);
        List<Habit> userBHabits = habitService.getHabits(userB);

        // Then: user B should NOT see user A's habits
        assertThat(userAHabits).hasSize(1);
        assertThat(userBHabits).isEmpty();
    }
}
