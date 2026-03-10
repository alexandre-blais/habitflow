package com.habitflow.model.entity;

import com.habitflow.model.enums.HabitCategory;
import com.habitflow.model.enums.HabitFrequency;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import software.amazon.awssdk.enhanced.dynamodb.mapper.annotations.DynamoDbBean;
import software.amazon.awssdk.enhanced.dynamodb.mapper.annotations.DynamoDbPartitionKey;
import software.amazon.awssdk.enhanced.dynamodb.mapper.annotations.DynamoDbSortKey;

import java.time.LocalTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@DynamoDbBean
public class Habit {

    private String pk;          // USER#<userId>
    private String sk;          // HABIT#<habitId>
    private String habitId;
    private String userId;
    private String name;
    private String description;
    private String icon;        // emoji icon
    private String color;       // hex color
    private HabitCategory category;
    private HabitFrequency frequency;
    private List<String> customDays;        // ["MON", "WED", "FRI"]
    private Integer timesPerWeek;           // if frequency = TIMES_PER_WEEK
    private LocalTime preferredTime;        // user's preferred reminder time
    private boolean smartNudgeEnabled;      // AI picks the time
    private boolean isActive;
    private int currentStreak;
    private int longestStreak;
    private int totalCompletions;
    private String createdAt;
    private String updatedAt;

    @DynamoDbPartitionKey
    public String getPk() {
        return this.pk;
    }

    @DynamoDbSortKey
    public String getSk() {
        return this.sk;
    }
}
