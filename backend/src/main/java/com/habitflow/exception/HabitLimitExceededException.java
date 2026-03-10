package com.habitflow.exception;

public class HabitLimitExceededException extends RuntimeException {

    public HabitLimitExceededException(int limit) {
        super("Habit limit reached (" + limit + "). Upgrade to Pro for unlimited habits.");
    }
}
