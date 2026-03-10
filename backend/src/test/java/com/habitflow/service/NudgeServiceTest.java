package com.habitflow.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.habitflow.model.dto.response.NudgeResponse;
import com.habitflow.model.entity.Habit;
import com.habitflow.model.entity.HabitCompletion;
import com.habitflow.model.entity.MoodEntry;
import com.habitflow.model.entity.Nudge;
import com.habitflow.model.enums.HabitCategory;
import com.habitflow.model.enums.NudgeType;
import com.habitflow.repository.DynamoDbRepository;
import com.habitflow.util.DynamoDbKeyBuilder;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;
import software.amazon.awssdk.core.SdkBytes;
import software.amazon.awssdk.services.bedrockruntime.BedrockRuntimeClient;
import software.amazon.awssdk.services.bedrockruntime.model.InvokeModelRequest;
import software.amazon.awssdk.services.bedrockruntime.model.InvokeModelResponse;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class NudgeServiceTest {

    @Mock
    private DynamoDbRepository repository;

    @Mock
    private BedrockRuntimeClient bedrockClient;

    @Spy
    private ObjectMapper objectMapper = new ObjectMapper();

    @InjectMocks
    private NudgeService nudgeService;

    private static final String USER_ID = "user-123";

    @Test
    void shouldReturnEmptyWhenNoHabits() {
        when(repository.queryByPkAndSkPrefix(anyString(), anyString(), eq(Habit.class)))
                .thenReturn(List.of());

        List<NudgeResponse> result = nudgeService.generateSmartNudges(USER_ID);

        assertThat(result).isEmpty();
        verifyNoInteractions(bedrockClient);
    }

    @Test
    void shouldReturnEmptyWhenNoSmartNudgeHabits() {
        Habit habit = Habit.builder()
                .habitId("hab-001")
                .name("Exercise")
                .smartNudgeEnabled(false)
                .isActive(true)
                .build();

        when(repository.queryByPkAndSkPrefix(anyString(), anyString(), eq(Habit.class)))
                .thenReturn(List.of(habit));

        List<NudgeResponse> result = nudgeService.generateSmartNudges(USER_ID);

        assertThat(result).isEmpty();
        verifyNoInteractions(bedrockClient);
    }

    @Test
    void shouldGenerateNudgesFromBedrockResponse() {
        // Given: active habit with smart nudge
        Habit habit = Habit.builder()
                .habitId("hab-abc")
                .name("Méditer")
                .category(HabitCategory.MINDFULNESS)
                .smartNudgeEnabled(true)
                .isActive(true)
                .currentStreak(5)
                .totalCompletions(20)
                .build();

        when(repository.queryByPkAndSkPrefix(anyString(), anyString(), eq(Habit.class)))
                .thenReturn(List.of(habit));
        when(repository.queryByPkAndSkBetween(anyString(), anyString(), anyString(), eq(HabitCompletion.class)))
                .thenReturn(List.of());
        when(repository.queryByPkAndSkBetween(anyString(), anyString(), anyString(), eq(MoodEntry.class)))
                .thenReturn(List.of());

        // Mock Bedrock response
        String bedrockJson = "{\"content\":[{\"text\":\"[{\\\"habitId\\\":\\\"hab-abc\\\",\\\"type\\\":\\\"SMART_TIMING\\\",\\\"title\\\":\\\"C'est l'heure!\\\",\\\"message\\\":\\\"T'as l'habitude de méditer le matin. Go!\\\",\\\"suggestedTime\\\":\\\"08:30\\\"}]\"}]}";
        InvokeModelResponse bedrockResponse = InvokeModelResponse.builder()
                .body(SdkBytes.fromUtf8String(bedrockJson))
                .build();
        when(bedrockClient.invokeModel(any(InvokeModelRequest.class)))
                .thenReturn(bedrockResponse);

        // When
        List<NudgeResponse> result = nudgeService.generateSmartNudges(USER_ID);

        // Then
        assertThat(result).hasSize(1);
        assertThat(result.get(0).getHabitId()).isEqualTo("hab-abc");
        assertThat(result.get(0).getHabitName()).isEqualTo("Méditer");
        assertThat(result.get(0).getType()).isEqualTo(NudgeType.SMART_TIMING);
        assertThat(result.get(0).getSuggestedTime()).isEqualTo("08:30");

        // Verify nudge was persisted
        verify(repository).putItem(any(Nudge.class), eq(Nudge.class));
    }

    @Test
    void shouldHandleBedrockFailureGracefully() {
        Habit habit = Habit.builder()
                .habitId("hab-001")
                .name("Exercise")
                .smartNudgeEnabled(true)
                .isActive(true)
                .build();

        when(repository.queryByPkAndSkPrefix(anyString(), anyString(), eq(Habit.class)))
                .thenReturn(List.of(habit));
        when(repository.queryByPkAndSkBetween(anyString(), anyString(), anyString(), eq(HabitCompletion.class)))
                .thenReturn(List.of());
        when(repository.queryByPkAndSkBetween(anyString(), anyString(), anyString(), eq(MoodEntry.class)))
                .thenReturn(List.of());

        when(bedrockClient.invokeModel(any(InvokeModelRequest.class)))
                .thenThrow(new RuntimeException("Bedrock unavailable"));

        List<NudgeResponse> result = nudgeService.generateSmartNudges(USER_ID);

        assertThat(result).isEmpty();
    }

    @Test
    void shouldGetExistingNudges() {
        Nudge nudge = Nudge.builder()
                .nudgeId("ndg-001")
                .habitId("hab-abc")
                .habitName("Méditer")
                .type(NudgeType.STREAK_REMINDER)
                .title("Garde ton streak!")
                .message("T'es à 7 jours de suite, lâche pas!")
                .suggestedTime("09:00")
                .build();

        when(repository.queryByPkAndSkPrefix(
                DynamoDbKeyBuilder.userPk(USER_ID),
                DynamoDbKeyBuilder.nudgePrefix(),
                Nudge.class
        )).thenReturn(List.of(nudge));

        List<NudgeResponse> result = nudgeService.getNudges(USER_ID);

        assertThat(result).hasSize(1);
        assertThat(result.get(0).getNudgeId()).isEqualTo("ndg-001");
        assertThat(result.get(0).getType()).isEqualTo(NudgeType.STREAK_REMINDER);
    }

    @Test
    void shouldMarkNudgeAsActedOn() {
        Nudge nudge = Nudge.builder()
                .pk(DynamoDbKeyBuilder.userPk(USER_ID))
                .sk(DynamoDbKeyBuilder.nudgeSk("ndg-001"))
                .nudgeId("ndg-001")
                .actedOn(false)
                .build();

        when(repository.getItem(
                DynamoDbKeyBuilder.userPk(USER_ID),
                DynamoDbKeyBuilder.nudgeSk("ndg-001"),
                Nudge.class
        )).thenReturn(Optional.of(nudge));

        nudgeService.markActedOn(USER_ID, "ndg-001");

        assertThat(nudge.isActedOn()).isTrue();
        verify(repository).putItem(nudge, Nudge.class);
    }
}
