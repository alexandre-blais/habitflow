package com.habitflow.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.habitflow.model.dto.response.InsightResponse;
import com.habitflow.model.entity.Habit;
import com.habitflow.model.entity.HabitCompletion;
import com.habitflow.model.entity.Insight;
import com.habitflow.model.entity.MoodEntry;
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
public class InsightService {

    private final DynamoDbRepository repository;
    private final BedrockRuntimeClient bedrockClient;
    private final ObjectMapper objectMapper;

    @Value("${habitflow.ai.model-id:anthropic.claude-3-haiku-20240307-v1:0}")
    private String modelId;

    @Value("${habitflow.ai.max-tokens:512}")
    private int maxTokens;

    /**
     * Generate habit correlation insights using Claude Haiku.
     * PREMIUM tier only — caller must verify subscription.
     */
    public List<InsightResponse> generateInsights(String userId) {
        List<Habit> habits = this.repository.queryByPkAndSkPrefix(
                DynamoDbKeyBuilder.userPk(userId),
                DynamoDbKeyBuilder.habitPrefix(),
                Habit.class
        );

        if (habits.size() < 2) {
            return List.of(); // Need at least 2 habits for correlations
        }

        // Gather 30 days of completions for better correlation analysis
        String today = LocalDate.now().toString();
        String thirtyDaysAgo = LocalDate.now().minusDays(30).toString();
        List<HabitCompletion> completions = this.repository.queryByPkAndSkBetween(
                DynamoDbKeyBuilder.userPk(userId),
                DynamoDbKeyBuilder.completionSk(thirtyDaysAgo, ""),
                DynamoDbKeyBuilder.completionSk(today, "~"),
                HabitCompletion.class
        );

        // Gather 30 days of moods
        List<MoodEntry> moods = this.repository.queryByPkAndSkBetween(
                DynamoDbKeyBuilder.userPk(userId),
                DynamoDbKeyBuilder.moodSk(thirtyDaysAgo),
                DynamoDbKeyBuilder.moodSk(today + "~"),
                MoodEntry.class
        );

        if (completions.size() < 5) {
            return List.of(); // Not enough data for meaningful insights
        }

        String prompt = buildInsightPrompt(habits, completions, moods, today);
        String aiResponse = invokeClaudeHaiku(prompt);

        return parseInsights(userId, aiResponse);
    }

    /**
     * Get existing (non-dismissed, non-expired) insights.
     */
    public List<InsightResponse> getInsights(String userId) {
        List<Insight> insights = this.repository.queryByPkAndSkPrefix(
                DynamoDbKeyBuilder.userPk(userId),
                DynamoDbKeyBuilder.insightPrefix(),
                Insight.class
        );

        String now = Instant.now().toString();
        return insights.stream()
                .filter(i -> !i.isDismissed())
                .filter(i -> i.getExpiresAt() == null || i.getExpiresAt().compareTo(now) > 0)
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    /**
     * Dismiss an insight so it no longer appears.
     */
    public void dismissInsight(String userId, String insightId) {
        Insight insight = this.repository.getItem(
                DynamoDbKeyBuilder.userPk(userId),
                DynamoDbKeyBuilder.insightSk(insightId),
                Insight.class
        ).orElse(null);

        if (insight != null) {
            insight.setDismissed(true);
            this.repository.putItem(insight, Insight.class);
        }
    }

    private String buildInsightPrompt(List<Habit> habits, List<HabitCompletion> completions,
                                       List<MoodEntry> moods, String today) {
        StringBuilder sb = new StringBuilder();
        sb.append("Tu es un analyste de données comportementales pour HabitFlow, une app québécoise de suivi d'habitudes. ");
        sb.append("Analyse les données suivantes et trouve des corrélations intéressantes entre les habitudes et l'humeur. ");
        sb.append("Utilise un ton québécois naturel et encourageant.\n");
        sb.append("Date d'aujourd'hui: ").append(today).append("\n\n");

        sb.append("## Habitudes\n");
        for (Habit h : habits) {
            sb.append("- ").append(h.getName())
                    .append(" (ID: ").append(h.getHabitId())
                    .append(", catégorie: ").append(h.getCategory())
                    .append(", total: ").append(h.getTotalCompletions())
                    .append(")\n");
        }

        sb.append("\n## Complétions (30 derniers jours)\n");
        for (HabitCompletion c : completions) {
            sb.append("- ").append(c.getDate()).append(": ").append(c.getHabitId());
            if (c.getMoodBefore() > 0) {
                sb.append(" (humeur: ").append(c.getMoodBefore())
                        .append("→").append(c.getMoodAfter()).append(")");
            }
            sb.append("\n");
        }

        sb.append("\n## Humeurs (30 derniers jours)\n");
        if (moods.isEmpty()) {
            sb.append("Aucune donnée d'humeur.\n");
        } else {
            for (MoodEntry m : moods) {
                sb.append("- ").append(m.getDate())
                        .append(": mood=").append(m.getScore())
                        .append(", énergie=").append(m.getEnergyLevel())
                        .append(", stress=").append(m.getStressLevel()).append("\n");
            }
        }

        sb.append("\n## Instructions\n");
        sb.append("Génère entre 1 et 3 insights JSON. Chaque insight doit avoir:\n");
        sb.append("- type: CORRELATION (lien entre 2 habitudes), TREND (tendance générale), ou COACHING (conseil personnalisé)\n");
        sb.append("- title: titre accrocheur (max 60 caractères)\n");
        sb.append("- message: explication claire et motivante (max 300 caractères)\n");
        sb.append("- habitId1: (optionnel) première habitude concernée\n");
        sb.append("- habitId2: (optionnel) deuxième habitude concernée (pour CORRELATION)\n\n");
        sb.append("Réponds UNIQUEMENT avec un JSON array. Exemple:\n");
        sb.append("[{\"type\":\"CORRELATION\",\"title\":\"Sommeil + Méditation\",\"message\":\"Tu dors 40min de plus les jours où tu médites. Continue!\",\"habitId1\":\"hab-xxx\",\"habitId2\":\"hab-yyy\"}]");

        return sb.toString();
    }

    private String invokeClaudeHaiku(String prompt) {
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
            log.error("Failed to invoke Claude Haiku via Bedrock for insights", e);
            return "[]";
        }
    }

    private List<InsightResponse> parseInsights(String userId, String aiResponse) {
        List<InsightResponse> responses = new ArrayList<>();
        try {
            String json = aiResponse.trim();
            if (json.contains("[")) {
                json = json.substring(json.indexOf("["), json.lastIndexOf("]") + 1);
            }

            JsonNode insightsArray = this.objectMapper.readTree(json);
            String now = Instant.now().toString();
            String expiresAt = LocalDate.now().plusDays(7).atStartOfDay().toString();

            for (JsonNode node : insightsArray) {
                String insightId = IdGenerator.newInsightId();
                String type = node.path("type").asText("COACHING");
                String title = node.path("title").asText();
                String message = node.path("message").asText();
                String habitId1 = node.path("habitId1").asText(null);
                String habitId2 = node.path("habitId2").asText(null);

                Insight insight = Insight.builder()
                        .pk(DynamoDbKeyBuilder.userPk(userId))
                        .sk(DynamoDbKeyBuilder.insightSk(insightId))
                        .insightId(insightId)
                        .userId(userId)
                        .type(type)
                        .title(title)
                        .message(message)
                        .habitId1(habitId1)
                        .habitId2(habitId2)
                        .dismissed(false)
                        .createdAt(now)
                        .expiresAt(expiresAt)
                        .build();

                this.repository.putItem(insight, Insight.class);

                responses.add(InsightResponse.builder()
                        .insightId(insightId)
                        .type(type)
                        .title(title)
                        .message(message)
                        .createdAt(now)
                        .build());
            }
        } catch (Exception e) {
            log.error("Failed to parse AI insight response: {}", aiResponse, e);
        }
        return responses;
    }

    private InsightResponse toResponse(Insight insight) {
        return InsightResponse.builder()
                .insightId(insight.getInsightId())
                .type(insight.getType())
                .title(insight.getTitle())
                .message(insight.getMessage())
                .createdAt(insight.getCreatedAt())
                .build();
    }
}
