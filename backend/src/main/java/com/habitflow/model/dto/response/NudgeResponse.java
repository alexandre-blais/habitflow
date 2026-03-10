package com.habitflow.model.dto.response;

import com.habitflow.model.enums.NudgeType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class NudgeResponse {

    private String nudgeId;
    private String habitId;
    private String habitName;
    private NudgeType type;
    private String title;
    private String message;
    private String suggestedTime;
}
