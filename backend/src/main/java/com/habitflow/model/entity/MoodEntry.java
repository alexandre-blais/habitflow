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
public class MoodEntry {

    private String pk;          // USER#<userId>
    private String sk;          // MOOD#<date>
    private String userId;
    private String date;        // ISO date
    private int score;          // 1-5 (1=terrible, 5=amazing)
    private String note;        // optional
    private int energyLevel;    // 1-5
    private int stressLevel;    // 1-5
    private String createdAt;

    @DynamoDbPartitionKey
    public String getPk() {
        return this.pk;
    }

    @DynamoDbSortKey
    public String getSk() {
        return this.sk;
    }
}
