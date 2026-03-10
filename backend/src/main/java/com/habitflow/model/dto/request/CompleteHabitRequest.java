package com.habitflow.model.dto.request;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CompleteHabitRequest {

    private String note;
    private Integer moodBefore;     // 1-5
    private Integer moodAfter;      // 1-5
    private String triggerType;     // MANUAL, NUDGE, WIDGET
    private Double latitude;
    private Double longitude;
}
