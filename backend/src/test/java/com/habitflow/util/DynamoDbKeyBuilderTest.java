package com.habitflow.util;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class DynamoDbKeyBuilderTest {

    @Test
    void shouldBuildUserPk() {
        assertThat(DynamoDbKeyBuilder.userPk("u-123")).isEqualTo("USER#u-123");
    }

    @Test
    void shouldBuildHabitSk() {
        assertThat(DynamoDbKeyBuilder.habitSk("hab-abc")).isEqualTo("HABIT#hab-abc");
    }

    @Test
    void shouldBuildCompletionSk() {
        assertThat(DynamoDbKeyBuilder.completionSk("2026-03-10", "hab-abc"))
                .isEqualTo("COMPLETION#2026-03-10#hab-abc");
    }

    @Test
    void shouldBuildMoodSk() {
        assertThat(DynamoDbKeyBuilder.moodSk("2026-03-10")).isEqualTo("MOOD#2026-03-10");
    }

    @Test
    void shouldBuildProfileSk() {
        assertThat(DynamoDbKeyBuilder.profileSk()).isEqualTo("PROFILE");
    }

    @Test
    void shouldBuildPrefixes() {
        assertThat(DynamoDbKeyBuilder.habitPrefix()).isEqualTo("HABIT#");
        assertThat(DynamoDbKeyBuilder.completionPrefix()).isEqualTo("COMPLETION#");
        assertThat(DynamoDbKeyBuilder.completionDatePrefix("2026-03-10"))
                .isEqualTo("COMPLETION#2026-03-10#");
        assertThat(DynamoDbKeyBuilder.moodPrefix()).isEqualTo("MOOD#");
    }
}
