package com.habitflow.util;

/**
 * Factory for all DynamoDB partition and sort keys.
 * NEVER hardcode key prefixes — always use this class.
 */
public final class DynamoDbKeyBuilder {

    private DynamoDbKeyBuilder() {}

    // ── Partition Keys ──

    public static String userPk(String userId) {
        return "USER#" + userId;
    }

    // ── Sort Keys ──

    public static String habitSk(String habitId) {
        return "HABIT#" + habitId;
    }

    public static String completionSk(String date, String habitId) {
        return "COMPLETION#" + date + "#" + habitId;
    }

    public static String streakSk(String habitId) {
        return "STREAK#" + habitId;
    }

    public static String nudgeSk(String nudgeId) {
        return "NUDGE#" + nudgeId;
    }

    public static String profileSk() {
        return "PROFILE";
    }

    public static String subscriptionSk() {
        return "SUBSCRIPTION";
    }

    public static String moodSk(String date) {
        return "MOOD#" + date;
    }

    public static String insightSk(String insightId) {
        return "INSIGHT#" + insightId;
    }

    // ── Prefixes for queries ──

    public static String habitPrefix() {
        return "HABIT#";
    }

    public static String completionPrefix() {
        return "COMPLETION#";
    }

    public static String completionDatePrefix(String date) {
        return "COMPLETION#" + date + "#";
    }

    public static String streakPrefix() {
        return "STREAK#";
    }

    public static String nudgePrefix() {
        return "NUDGE#";
    }

    public static String moodPrefix() {
        return "MOOD#";
    }

    public static String insightPrefix() {
        return "INSIGHT#";
    }
}
