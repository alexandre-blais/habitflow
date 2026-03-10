package com.habitflow.model.entity;

import com.habitflow.model.enums.SubscriptionTier;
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
public class UserProfile {

    private String pk;              // USER#<userId>
    private String sk;              // PROFILE
    private String userId;
    private String email;
    private String displayName;
    private String locale;          // fr-CA, en-CA, fr-FR
    private String timezone;        // America/Montreal
    private SubscriptionTier tier;
    private String stripeCustomerId;
    private String stripeSubscriptionId;
    private boolean onboardingCompleted;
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
