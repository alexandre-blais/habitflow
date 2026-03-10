package com.habitflow.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.habitflow.model.dto.response.NudgeResponse;
import com.habitflow.model.entity.Habit;
import com.habitflow.model.entity.HabitCompletion;
import com.habitflow.model.entity.MoodEntry;
import com.habitflow.model.entity.Nudge;
import com.habitflow.model.enums.NudgeType;
import com.habitflow.repository.DynamoDbRepository;
import com.habitflow.util.DynamoDbKeyBuilder;
import com.habitflow.util.IdGenerator;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import software.amazon.awssdk.core.SdkBytes;
import software.amazon.awssdk.services.bedrockruntime.BedrockRuntimeClient;
import software.amazon.awssdk.services.bedrockruntime.model.InvokeModelRequest;
import software.amazon.awssdk.services.bedrockruntime.model.InvokeModelResponse;

import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class NudgeService {

    private final DynamoDbRepository repository;
    private final BedrockRuntimeClient bedrockClient;
    private final ObjectMapper objectMapper;

    @Value("${habitflow.ai.model-id:anthropic.claude-3-haiku-20240307-v1:0}")
    private String modelId;

    @Value("${habitflow.ai.max-tokens:512}")
    private int maxTokens;

    /**
     * Generate smart nudges for a user by analyzing their habit data with Claude Haiku.
     * PRO/PREMIUM tier only — caller must verify subscription.
     */
    public List<NudgeResponse> generateSmartNudges(String userId) {
        List<Habit> habits = this.repository.queryByPkAndSkPrefix(
                DynamoDbKeyBuilder.userPk(userId),
                DynamoDbKeyBuilder.habitPrefix(),
                Habit.class
        );

        if (habits.isEmpty()) {
            return List.of();
        }

        // Only process habits with smart nudge enabled
        List<Habit> nudgeHabits = habits.stream()
                .filter(Habit::isSmartNudgeEnabled)
                .filter(Habit::isActive)
                .collect(Collectors.toList());

        if (nudgeHabits.isEmpty()) {
            return List.of();
        }

        // Gather recent completions (last 14 days)
        String today = LocalDate.now().toString();
        String twoWeeksAgo = LocalDate.now().minusDays(14).toString();
        List<HabitCompletion> completions = this.repository.queryByPkAndSkBetween(
                DynamoDbKeyBuilder.userPk(userId),
                DynamoDbKeyBuilder.completionSk(twoWeeksAgo, ""),
                DynamoDbKeyBuilder.completionSk(today, "~"),
                HabitCompletion.class
        );

        // Gather recent moods (last 7 days)
        String oneWeekAgo = LocalDate.now().minusDays(7).toString();
        List<MoodEntry> moods = this.repository.queryByPkAndSkBetween(
                DynamoDbKeyBuilder.userPk(userId),
                DynamoDbKeyBuilder.moodSk(oneWeekAgo),
                DynamoDbKeyBuilder.moodSk(today + "~"),
                MoodEntry.class
        );

        String prompt = buildPrompt(nudgeHabits, completions, moods, today);
        String aiResponse = invokeClaudeHaiku(prompt);

        return parseNudges(userId, aiResponse, nudgeHabits);
    }

    /**
     * Get existing nudges for a user (history).
     */
    public List<NudgeResponse> getNudges(String userId) {
        List<Nudge> nudges = this.repository.queryByPkAndSkPrefix(
                DynamoDbKeyBuilder.userPk(userId),
                DynamoDbKeyBuilder.nudgePrefix(),
                Nudge.class
        );

        return nudges.stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    /**
     * Mark a nudge as acted on (user completed the habit after receiving nudge).
     */
    public void markActedOn(String userId, String nudgeId) {
        Nudge nudge = this.repository.getItem(
                DynamoDbKeyBuilder.userPk(userId),
                DynamoDbKeyBuilder.nudgeSk(nudgeId),
                Nudge.class
        ).orElse(null);

        if (nudge != null) {
            nudge.setActedOn(true);
            this.repository.putItem(nudge, Nudge.class);
        }
    }

    private String buildPrompt(List<Habit> habits, List<HabitCompletion> completions,
                               List<MoodEntry> moods, String today) {
        StringBuilder sb = new StringBuilder();
        sb.append("Tu es un coach d'habitudes intelligent pour une app québécoise appelée HabitFlow. ");
        sb.append("Analyse les données suivantes et génère des nudges personnalisés en français québécois (ton naturel, pas français de France). ");
        sb.append("Date d'aujourd'hui: ").append(today).append("\n\n");

        sb.append("## Habitudes actives\n");
        for (Habit h : habits) {
            sb.append("- ").append(h.getName())
                    .append(" (ID: ").append(h.getHabitId())
                    .append(", catégorie: ").append(h.getCategory())
                    .append(", streak: ").append(h.getCurrentStreak())
                    .append(", total: ").append(h.getTotalCompletions());
            if (h.getPreferredTime() != null) {
                sb.append(", heure préférée: ").append(h.getPreferredTime());
            }
            sb.append(")\n");
        }

        sb.append("\n## Complétions récentes (14 derniers jours)\n");
        if (completions.isEmpty()) {
            sb.append("Aucune complétion récente.\n");
        } else {
            for (HabitCompletion c : completions) {
                sb.append("- ").append(c.getDate())
                        .append(" : habit ").append(c.getHabitId())
                        .append(" complété à ").append(c.getCompletedAt());
                if (c.getMoodBefore() > 0) {
                    sb.append(" (humeur avant: ").append(c.getMoodBefore())
                            .append(", après: ").append(c.getMoodAfter()).append(")");
                }
                sb.append("\n");
            }
        }

        sb.append("\n## Humeurs récentes (7 derniers jours)\n");
        if (moods.isEmpty()) {
            sb.append("Aucune donnée d'humeur.\n");
        } else {
            for (MoodEntry m : moods) {
                sb.append("- ").append(m.getDate())
                        .append(" : score ").append(m.getScore())
                        .append("/5, énergie: ").append(m.getEnergyLevel())
                        .append("/5, stress: ").append(m.getStressLevel()).append("/5\n");
            }
        }

        sb.append("\n## Instructions\n");
        sb.append("Génère entre 1 et 3 nudges JSON. Chaque nudge doit avoir:\n");
        sb.append("- habitId: l'ID de l'habitude ciblée\n");
        sb.append("- type: un de SMART_TIMING, STREAK_REMINDER, CORRELATION, MOOD_AWARE, IDLE_WINDOW\n");
        sb.append("- title: titre court et motivant (max 50 caractères)\n");
        sb.append("- message: message personnalisé et encourageant (max 200 caractères)\n");
        sb.append("- suggestedTime: heure suggérée au format HH:mm\n\n");
        sb.append("Réponds UNIQUEMENT avec un JSON array, sans texte autour. Exemple:\n");
        sb.append("[{\"habitId\":\"hab-xxx\",\"type\":\"SMART_TIMING\",\"title\":\"C'est l'heure!\",\"message\":\"T'as l'habitude de faire ça vers cette heure-là. Go!\",\"suggestedTime\":\"08:30\"}]");

        return sb.toString();
    }

    String invokeClaudeHaiku(String prompt) {
        try {
            String requestBody = this.objectMapper.writeValueAsString(new java.util.LinkedHashMap<>() {{
                put("anthropic_version", "bedrock-2023-05-31");
                put("max_tokens", maxTokens);
                put("messages", List.of(new java.util.LinkedHashMap<>() {{
                    put("role", "user");
                    put("content", prompt);
                }}));
            }});

            InvokeModelRequest request = InvokeModelRequest.builder()
                    .modelId(this.modelId)
                    .contentType("application/json")
                    .accept("application/json")
                    .body(SdkBytes.fromUtf8String(requestBody))
                    .build();

            InvokeModelResponse response = this.bedrockClient.invokeModel(request);
            String responseBody = response.body().asUtf8String();

            JsonNode root = this.objectMapper.readTree(responseBody);
            return root.path("content").get(0).path("text").asText();
        } catch (Exception e) {
            log.error("Failed to invoke Claude Haiku via Bedrock", e);
            return "[]";
        }
    }

    private List<NudgeResponse> parseNudges(String userId, String aiResponse, List<Habit> habits) {
        List<NudgeResponse> responses = new ArrayList<>();
        try {
            // Extract JSON array from response (Claude sometimes wraps in markdown)
            String json = aiResponse.trim();
            if (json.contains("[")) {
                json = json.substring(json.indexOf("["), json.lastIndexOf("]") + 1);
            }

            JsonNode nudgesArray = this.objectMapper.readTree(json);

            // Build habitId -> habitName lookup
            var habitNames = habits.stream()
                    .collect(Collectors.toMap(Habit::getHabitId, Habit::getName));

            String now = Instant.now().toString();

            for (JsonNode node : nudgesArray) {
                String nudgeId = IdGenerator.newNudgeId();
                String habitId = node.path("habitId").asText();
                String habitName = habitNames.getOrDefault(habitId, "");
                NudgeType type = parseNudgeType(node.path("type").asText());
                String title = node.path("title").asText();
                String message = node.path("message").asText();
                String suggestedTime = node.path("suggestedTime").asText();

                // Persist nudge to DynamoDB
                Nudge nudge = Nudge.builder()
                        .pk(DynamoDbKeyBuilder.userPk(userId))
                        .sk(DynamoDbKeyBuilder.nudgeSk(nudgeId))
                        .nudgeId(nudgeId)
                        .userId(userId)
                        .habitId(habitId)
                        .habitName(habitName)
                        .type(type)
                        .title(title)
                        .message(message)
                        .suggestedTime(suggestedTime)
                        .delivered(false)
                        .actedOn(false)
                        .createdAt(now)
                        .build();

                this.repository.putItem(nudge, Nudge.class);

                responses.add(NudgeResponse.builder()
                        .nudgeId(nudgeId)
                        .habitId(habitId)
                        .habitName(habitName)
                        .type(type)
                        .title(title)
                        .message(message)
                        .suggestedTime(suggestedTime)
                        .build());
            }
        } catch (Exception e) {
            log.error("Failed to parse AI nudge response: {}", aiResponse, e);
        }
        return responses;
    }

    private NudgeType parseNudgeType(String type) {
        try {
            return NudgeType.valueOf(type);
        } catch (IllegalArgumentException e) {
            return NudgeType.SMART_TIMING;
        }
    }

    private NudgeResponse toResponse(Nudge nudge) {
        return NudgeResponse.builder()
                .nudgeId(nudge.getNudgeId())
                .habitId(nudge.getHabitId())
                .habitName(nudge.getHabitName())
                .type(nudge.getType())
                .title(nudge.getTitle())
                .message(nudge.getMessage())
                .suggestedTime(nudge.getSuggestedTime())
                .build();
    }
}
