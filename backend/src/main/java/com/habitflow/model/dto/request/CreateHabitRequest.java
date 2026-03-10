package com.habitflow.model.dto.request;

import com.habitflow.model.enums.HabitCategory;
import com.habitflow.model.enums.HabitFrequency;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateHabitRequest {

    @NotBlank(message = "Habit name is required")
    private String name;

    private String description;

    private String icon;

    private String color;

    @NotNull(message = "Category is required")
    private HabitCategory category;

    @NotNull(message = "Frequency is required")
    private HabitFrequency frequency;

    private List<String> customDays;

    private Integer timesPerWeek;

    private String preferredTime;   // HH:mm format

    private boolean smartNudgeEnabled;
}
