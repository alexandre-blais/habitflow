package com.habitflow.model.enums;

public enum NudgeType {
    SMART_TIMING,       // AI-picked optimal moment
    STREAK_REMINDER,    // About to break streak
    CORRELATION,        // "You sleep better when you exercise"
    SEASONAL,           // Winter mode / seasonal adjustment
    MOOD_AWARE,         // Based on mood patterns
    IDLE_WINDOW         // Detected free time gap
}
