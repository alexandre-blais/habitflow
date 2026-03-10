package com.habitflow.model.entity;

import com.habitflow.model.enums.NudgeType;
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
public class Nudge {

    private String pk;          // USER#<userId>
    private String sk;          // NUDGE#<nudgeId>
    private String nudgeId;
    private String userId;
    private String habitId;
    private String habitName;
    private NudgeType type;
    private String title;       // nudge title (localized)
    private String message;     // nudge body (localized)
    private String suggestedTime; // HH:mm — AI-recommended time
    private boolean delivered;
    private boolean actedOn;    // did user complete the habit after nudge?
    private String createdAt;
    private String deliveredAt;

    @DynamoDbPartitionKey
    public String getPk() {
        return this.pk;
    }

    @DynamoDbSortKey
    public String getSk() {
        return this.sk;
    }
}
