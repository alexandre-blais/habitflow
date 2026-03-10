# HabitFlow — AI-Powered Habit Tracker

> Ton coach d'habitudes intelligent. Built for Quebec, designed for the world.

## Overview

HabitFlow is an AI-powered habit tracker that uses contextual intelligence (phone sensors, calendar, behavior patterns) to deliver **smart nudges at the perfect moment** — not dumb reminders at fixed times.

### What Makes HabitFlow Different

| Feature | Traditional Trackers | HabitFlow |
|---------|---------------------|-----------|
| Reminders | Fixed time (8am daily) | AI picks the optimal moment based on your patterns |
| Language | Google Translate French | Native Québécois French |
| Insights | Streak counter | "You sleep 40min better on days you exercise" |
| Adaptation | Same routine forever | AI adjusts to seasons, energy, schedule |
| Winter mode | N/A | SAD-aware nudges, indoor alternatives Nov-March |

## Tech Stack

| Component | Technology | Notes |
|-----------|------------|-------|
| Mobile | React Native + Expo | iOS + Android |
| Backend | Java 21, Spring Boot 3.2 | AWS Lambda (SnapStart) |
| Database | DynamoDB | Single-table design |
| Auth | AWS Cognito | JWT, social login (Apple/Google) |
| Payments | Stripe | Subscriptions (Free/Pro/Premium) |
| Push | Firebase Cloud Messaging | Smart nudge delivery |
| AI/ML | Claude API + on-device ML | Nudge timing, habit correlation |
| Storage | AWS S3 + CloudFront | Assets, exports |
| Analytics | AWS CloudWatch | Structured JSON logging |
| CI/CD | GitHub Actions | Automated deploy |

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    MOBILE APP (Expo)                     │
│  React Native · TypeScript · Expo Notifications         │
└──────────────────────┬──────────────────────────────────┘
                       │ HTTPS (JWT)
┌──────────────────────▼──────────────────────────────────┐
│               API GATEWAY (REST)                         │
└──────────────────────┬──────────────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────────────┐
│          AWS LAMBDA (Spring Boot + SnapStart)             │
│  Controllers → Services → Repository                     │
│  TenantContext (user-scoped, from JWT)                   │
└───────┬──────────┬──────────┬───────────────────────────┘
        │          │          │
   ┌────▼───┐ ┌───▼────┐ ┌──▼──────┐
   │DynamoDB│ │Cognito │ │S3/SES   │
   │        │ │  Auth  │ │Storage  │
   └────────┘ └────────┘ └─────────┘
```

## Project Structure

```
habitflow/
├── backend/                    # Java 21 Spring Boot Lambda
│   └── src/main/java/com/habitflow/
│       ├── controller/         # REST controllers
│       ├── service/            # Business logic + AI nudge engine
│       ├── repository/         # DynamoDbRepository (single repo)
│       ├── model/
│       │   ├── entity/         # DynamoDB entities
│       │   ├── dto/            # Request/Response DTOs
│       │   └── enums/          # HabitCategory, NudgeType, etc.
│       ├── config/             # Spring + AWS config
│       ├── security/           # UserContext (JWT extraction)
│       ├── util/               # DynamoDbKeyBuilder, IdGenerator
│       ├── exception/          # Global exception handler
│       └── handler/            # Lambda event handlers
├── mobile/                     # React Native + Expo
│   └── src/
│       ├── screens/            # Onboarding, Habits, Dashboard, Settings
│       ├── components/         # UI components
│       ├── services/           # API client, notifications, sensors
│       ├── hooks/              # React Query hooks
│       ├── contexts/           # Auth, Theme, Language
│       ├── i18n/               # fr-CA, en-CA, fr-FR (Phase 3)
│       └── utils/              # Helpers
├── infrastructure/             # CloudFormation templates
├── .claude/                    # AI assistant config
├── .github/workflows/          # CI/CD
└── docs/                       # Feature docs
```

## Pricing Tiers

| Tier | Price | Features |
|------|-------|----------|
| **Gratuit** | $0 | 3 habits, basic reminders, streak tracking |
| **Pro** | $4.99/mo | Unlimited habits, AI smart nudges, analytics, Apple Health sync |
| **Premium** | $7.99/mo | Everything + mood insights, coaching, habit correlations |

## Launch Strategy

```
Phase 1 (Months 1-3):  Quebec-only, Québécois French → Dominate niche
Phase 2 (Months 4-8):  Add English for rest of Canada → 2x market
Phase 3 (Months 9-12): Add France French → 68M+ users addressable
Phase 4 (Year 2):      International (ES, PT, DE) → Global
```

## Relationship to ChronoCrew

HabitFlow is a **completely independent project** that reuses architectural patterns from ChronoCrew:
- Same DynamoDB single-table design pattern
- Same Spring Boot + Lambda + SnapStart approach
- Same layered architecture (Controller → Service → Repository)
- **Separate AWS resources** — different Lambda, DynamoDB table, API Gateway, S3 bucket
- **No shared code or dependencies** — zero risk of interference
