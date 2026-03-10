package com.habitflow.service;

import com.habitflow.model.dto.request.LogMoodRequest;
import com.habitflow.model.entity.MoodEntry;
import com.habitflow.repository.DynamoDbRepository;
import com.habitflow.util.DynamoDbKeyBuilder;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class MoodService {

    private final DynamoDbRepository repository;

    public MoodEntry logMood(String userId, LogMoodRequest request) {
        String today = LocalDate.now().toString();
        String now = Instant.now().toString();

        MoodEntry entry = MoodEntry.builder()
                .pk(DynamoDbKeyBuilder.userPk(userId))
                .sk(DynamoDbKeyBuilder.moodSk(today))
                .userId(userId)
                .date(today)
                .score(request.getScore())
                .note(request.getNote())
                .energyLevel(request.getEnergyLevel())
                .stressLevel(request.getStressLevel())
                .createdAt(now)
                .build();

        this.repository.putItem(entry, MoodEntry.class);
        return entry;
    }

    public List<MoodEntry> getMoodHistory(String userId, String startDate, String endDate) {
        return this.repository.queryByPkAndSkBetween(
                DynamoDbKeyBuilder.userPk(userId),
                DynamoDbKeyBuilder.moodSk(startDate),
                DynamoDbKeyBuilder.moodSk(endDate),
                MoodEntry.class
        );
    }
}
