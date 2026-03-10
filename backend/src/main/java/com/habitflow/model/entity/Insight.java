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
public class Insight {

    private String pk;          // USER#<userId>
    private String sk;          // INSIGHT#<insightId>
    private String insightId;
    private String userId;
    private String type;        // CORRELATION, TREND, COACHING
    private String title;       // "Sommeil + Méditation"
    private String message;     // "Tu dors 40min de plus les jours où tu médites"
    private String habitId1;    // first habit in correlation (optional)
    private String habitId2;    // second habit in correlation (optional)
    private boolean dismissed;
    private String createdAt;
    private String expiresAt;   // insights expire after 7 days

    @DynamoDbPartitionKey
    public String getPk() {
        return this.pk;
    }

    @DynamoDbSortKey
    public String getSk() {
        return this.sk;
    }
}
