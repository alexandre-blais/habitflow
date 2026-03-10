package com.habitflow.service;

import com.habitflow.model.dto.request.LogMoodRequest;
import com.habitflow.model.entity.MoodEntry;
import com.habitflow.repository.DynamoDbRepository;
import com.habitflow.util.DynamoDbKeyBuilder;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class MoodServiceTest {

    @Mock
    private DynamoDbRepository repository;

    @InjectMocks
    private MoodService moodService;

    private static final String USER_ID = "user-123";

    @Test
    void shouldLogMoodSuccessfully() {
        // Given
        LogMoodRequest request = LogMoodRequest.builder()
                .score(4)
                .energyLevel(3)
                .stressLevel(2)
                .note("Bonne journée!")
                .build();

        // When
        MoodEntry result = moodService.logMood(USER_ID, request);

        // Then
        assertThat(result.getScore()).isEqualTo(4);
        assertThat(result.getEnergyLevel()).isEqualTo(3);
        assertThat(result.getStressLevel()).isEqualTo(2);
        assertThat(result.getNote()).isEqualTo("Bonne journée!");
        assertThat(result.getUserId()).isEqualTo(USER_ID);
        assertThat(result.getPk()).isEqualTo(DynamoDbKeyBuilder.userPk(USER_ID));

        verify(repository).putItem(any(MoodEntry.class), eq(MoodEntry.class));
    }

    @Test
    void shouldGetMoodHistory() {
        // Given
        List<MoodEntry> entries = List.of(
                MoodEntry.builder().date("2026-03-08").score(3).build(),
                MoodEntry.builder().date("2026-03-09").score(4).build(),
                MoodEntry.builder().date("2026-03-10").score(5).build()
        );

        when(repository.queryByPkAndSkBetween(
                eq(DynamoDbKeyBuilder.userPk(USER_ID)),
                anyString(),
                anyString(),
                eq(MoodEntry.class)
        )).thenReturn(entries);

        // When
        List<MoodEntry> result = moodService.getMoodHistory(USER_ID, "2026-03-08", "2026-03-10");

        // Then
        assertThat(result).hasSize(3);
        assertThat(result.get(2).getScore()).isEqualTo(5);
    }
}
