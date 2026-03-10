package com.habitflow.model.dto.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LogMoodRequest {

    @Min(1) @Max(5)
    private int score;

    private String note;

    @Min(1) @Max(5)
    private int energyLevel;

    @Min(1) @Max(5)
    private int stressLevel;
}
