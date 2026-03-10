package com.habitflow.util;

import java.util.UUID;

public final class IdGenerator {

    private IdGenerator() {}

    public static String newHabitId() {
        return "hab-" + UUID.randomUUID().toString().substring(0, 8);
    }

    public static String newNudgeId() {
        return "ndg-" + UUID.randomUUID().toString().substring(0, 8);
    }

    public static String newInsightId() {
        return "ins-" + UUID.randomUUID().toString().substring(0, 8);
    }
}
