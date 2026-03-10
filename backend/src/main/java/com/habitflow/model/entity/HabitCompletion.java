package com.habitflow.model.entity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import software.amazon.awssdk.enhanced.dynamodb.mapper.annotations.DynamoDbBean;
import software.amazon.awssdk.enhanced.dynamodb.mapper.annotations.DynamoDbPartitionKey;
import software.amazon.awssdk.enhanced.dynamodb.mapper.annotations.DynamoDbSortKey;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@DynamoDbBean
public class HabitCompletion {

    private String pk;          // USER#<userId>
    private String sk;          // COMPLETION#<date>#<habitId>
    private String habitId;
    private String userId;
    private String date;        // ISO date: 2026-03-10
    private String completedAt; // ISO timestamp
    private String note;        // optional user note
    private Integer moodBefore; // 1-5 scale (optional)
    private Integer moodAfter;  // 1-5 scale (optional)
    private String triggerType; // MANUAL, NUDGE, WIDGET
    private Double latitude;    // optional location
    private Double longitude;

    @DynamoDbPartitionKey
    public String getPk() {
        return this.pk;
    }

    @DynamoDbSortKey
    public String getSk() {
        return this.sk;
    }
}
