# HabitFlow AI Assistant Configuration

> AI-powered habit tracker app — Quebec-first, then global.

## Project Overview

| Component | Technology |
|-----------|------------|
| Backend | Java 21, Spring Boot 3.2, AWS Lambda (SnapStart) |
| Database | DynamoDB (single-table design) |
| Mobile | React Native + Expo (TypeScript) |
| Auth | AWS Cognito (JWT, Apple/Google sign-in) |
| Payments | Stripe (subscriptions) |
| Push | Firebase Cloud Messaging |
| AI | AWS Bedrock (Claude Haiku) — nudges, insights, correlations |
| Storage | AWS S3 + CloudFront |
| CI/CD | GitHub Actions |

## Critical Rules

### 1. User Isolation (HIGHEST PRIORITY)
- **EVERY** database query MUST include userId via UserContext
- **NEVER** trust userId from request body — only from JWT via UserContext
- **ALWAYS** use DynamoDbKeyBuilder for key construction

### 2. Layered Architecture
- Controllers: HTTP concerns only, delegate to services
- Services: ALL business logic
- Repository: Data access only (single DynamoDbRepository)

### 3. i18n (ALL user-facing text)
- Primary: `fr-CA` (Québécois French)
- Secondary: `en-CA` (Canadian English)
- Phase 3: `fr-FR` (France French)
- Use natural Québécois tone, not France French

### 4. Subscription Enforcement
- FREE: max 3 habits, basic reminders
- PRO: unlimited habits, AI smart nudges, analytics
- PREMIUM: everything + mood insights, coaching, correlations
- Check `UserContext.getMaxHabits()` before creating habits

## DynamoDB Key Design

```
PK: USER#<userId>

Sort Keys:
  PROFILE                           → User profile & settings
  SUBSCRIPTION                      → Stripe subscription info
  HABIT#<habitId>                   → Habit definition
  COMPLETION#<date>#<habitId>       → Daily completion record
  STREAK#<habitId>                  → Streak tracking
  MOOD#<date>                       → Daily mood entry
  NUDGE#<nudgeId>                   → Nudge history
  INSIGHT#<insightId>               → AI-generated insights
```

## Project Structure

```
habitflow/
├── backend/src/main/java/com/habitflow/
│   ├── config/             # DynamoDbConfig, BedrockConfig, SecurityConfig, JacksonConfig
│   ├── controller/         # HabitController, MoodController, NudgeController, HealthController
│   ├── service/            # HabitService, MoodService, NudgeService, InsightService
│   ├── repository/         # DynamoDbRepository (single repo)
│   ├── model/entity/       # Habit, HabitCompletion, UserProfile, MoodEntry, Nudge, Insight
│   ├── model/dto/          # Request/Response DTOs
│   ├── model/enums/        # HabitCategory, HabitFrequency, NudgeType, SubscriptionTier
│   ├── security/           # UserContext (JWT extraction)
│   ├── util/               # DynamoDbKeyBuilder, IdGenerator
│   └── exception/          # GlobalExceptionHandler
├── mobile/src/
│   ├── screens/            # HomeScreen, DashboardScreen, SettingsScreen
│   ├── hooks/useQueries.ts # ALL React Query hooks (centralized)
│   ├── services/api.ts     # Axios API client
│   ├── types/              # TypeScript types
│   └── i18n/locales/       # fr-CA.json, en-CA.json
└── infrastructure/         # CloudFormation templates
```

## Relationship to ChronoCrew

**COMPLETELY INDEPENDENT** — no shared code, no shared AWS resources.

| Resource | ChronoCrew | HabitFlow |
|----------|------------|-----------|
| DynamoDB | `chrono-crew` | `habitflow` |
| Lambda | `chrono-crew-prod-backend` | `habitflow-prod-backend` |
| API Gateway | `hmgg6ls0z6` | NEW (separate) |
| S3 | `chrono-crew-assets` | `habitflow-assets` |

Same architectural patterns, zero interference.

## API Endpoints

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| GET | `/api/health` | Health check | Public |
| POST | `/api/habits` | Create habit | JWT |
| GET | `/api/habits` | List user habits | JWT |
| GET | `/api/habits/{id}` | Get habit details | JWT |
| POST | `/api/habits/{id}/complete` | Mark habit complete | JWT |
| DELETE | `/api/habits/{id}` | Delete habit | JWT |
| GET | `/api/habits/completions?date=` | Get completions by date | JWT |
| GET | `/api/habits/completions/range?startDate=&endDate=` | Get completions range | JWT |
| POST | `/api/mood` | Log mood entry | JWT |
| GET | `/api/mood/history?startDate=&endDate=` | Get mood history | JWT |
| POST | `/api/nudges/generate` | Generate AI smart nudges | JWT (PRO+) |
| GET | `/api/nudges` | Get nudge history | JWT |
| POST | `/api/nudges/{id}/acted` | Mark nudge acted on | JWT |
| POST | `/api/insights/generate` | Generate AI insights | JWT (PREMIUM) |
| GET | `/api/insights` | Get active insights | JWT |
| POST | `/api/insights/{id}/dismiss` | Dismiss an insight | JWT |

## AI Architecture (AWS Bedrock)

- **Provider**: AWS Bedrock — uses Lambda IAM role, no API keys needed
- **Model**: Claude Haiku (`anthropic.claude-3-haiku-20240307-v1:0`)
- **Config**: `BedrockConfig.java` creates `BedrockRuntimeClient` bean
- **NudgeService**: Analyzes 14 days of completions + 7 days of moods, sends Québécois French prompt to Claude, parses JSON nudges
- **InsightService**: Analyzes 30 days of data for correlations/trends, PREMIUM tier only
- **Nudge types**: SMART_TIMING, STREAK_REMINDER, CORRELATION, SEASONAL, MOOD_AWARE, IDLE_WINDOW
- **Tier gates**: Smart nudges require PRO+, insights require PREMIUM
- **Prompts**: Always in Québécois French, instruct Claude to return pure JSON arrays
- **Error handling**: Bedrock failures return empty lists (graceful degradation)

## Java Code Style

- Use `this.` for instance variables, NOT for method calls
- One stream operation per line
- Prefer method references: `.map(Habit::getName)`
- Business logic in Services only
- Comments explain WHY, not WHAT

## Mobile Code Style

- ALL user-facing text via i18n (`t()` function)
- Update ALL language files: `fr-CA.json`, `en-CA.json`
- React Query hooks centralized in `hooks/useQueries.ts`
- TypeScript strict mode
- Functional components only

## Pre-Commit Checklist

```bash
# 1. Backend tests
cd backend && mvn clean test

# 2. Mobile TypeScript check
cd ../mobile && npx tsc --noEmit

# 3. Only then commit
cd .. && git add -A && git commit -m "feat: description"
```

## Quick Reference

```bash
# Backend tests
cd backend && mvn clean test

# Mobile dev server
cd mobile && npx expo start

# Mobile iOS simulator
cd mobile && npx expo start --ios

# Mobile Android emulator
cd mobile && npx expo start --android
```
