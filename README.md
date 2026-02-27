# Graplr

A Tinder-style matchmaking app for BJJ (Brazilian Jiu-Jitsu) fighters. Create a fighter profile, set filters, swipe through opponents, and when both swipe right a chat opens to arrange a match.

## Tech Stack

- **Framework**: React Native with Expo SDK 55
- **Language**: TypeScript (strict mode)
- **Navigation**: Expo Router (file-based)
- **Backend**: Supabase (Auth, Database, Storage, Realtime)
- **State Management**: Zustand
- **Animations**: React Native Reanimated + Gesture Handler
- **Validation**: Zod
- **Testing**: Jest + React Native Testing Library
- **Build**: EAS Build (iOS + Android)

## Setup

### Prerequisites

- Node.js 18+
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- A Supabase project (https://supabase.com)
- EAS CLI for builds (`npm install -g eas-cli`)

### Install

```bash
git clone <repo-url>
cd graplr
npm install
```

### Configure Supabase

1. Create a new Supabase project
2. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
3. Fill in your Supabase URL and anon key in `.env`
4. Run the database migration:
   ```bash
   # Via Supabase CLI
   supabase db push

   # Or manually run the SQL in supabase/migrations/001_initial_schema.sql
   # in the Supabase SQL Editor
   ```
5. Enable the PostGIS extension in your Supabase project (Database > Extensions)
6. Create a `avatars` storage bucket in Supabase Storage (set to public)

### Run

```bash
# Start the development server
npm start

# iOS simulator
npm run ios

# Android emulator
npm run android
```

### Test

```bash
npm test
```

### Build

```bash
# Development build (simulator/emulator)
eas build --profile development --platform all

# Preview build (internal testing)
eas build --profile preview --platform all

# Production build (App Store / Play Store)
eas build --profile production --platform all
```

## Project Structure

```
graplr/
├── app/                          # Expo Router screens
│   ├── _layout.tsx               # Root layout (auth routing)
│   ├── index.tsx                 # Login / onboarding
│   ├── profile-setup.tsx         # Profile creation wizard
│   ├── (tabs)/
│   │   ├── _layout.tsx           # Tab navigator
│   │   ├── swipe.tsx             # Swipe stack (core screen)
│   │   └── matches.tsx           # Matches list
│   └── chat/
│       └── [matchId].tsx         # Chat screen
├── src/
│   ├── components/               # Reusable UI components
│   │   ├── BeltBadge.tsx         # Belt rank badge
│   │   ├── ChatBubble.tsx        # Message bubble
│   │   ├── ChatInput.tsx         # Chat text input
│   │   ├── EmptyState.tsx        # Empty state placeholder
│   │   ├── FighterCard.tsx       # Fighter profile card
│   │   ├── FilterModal.tsx       # Filter preferences modal
│   │   ├── LoadingSpinner.tsx    # Loading indicator
│   │   ├── MatchCard.tsx         # Match list item
│   │   ├── SwipeableCard.tsx     # Gesture-enabled swipe card
│   │   └── SwipeButtons.tsx      # Accept/reject buttons
│   ├── constants/                # App constants
│   │   └── index.ts              # Belt colors, weight classes
│   ├── lib/
│   │   └── supabase.ts           # Supabase client
│   ├── services/                 # Backend service layer
│   │   ├── authService.ts        # Authentication
│   │   ├── profileService.ts     # Profile CRUD + avatar
│   │   ├── swipeService.ts       # Swipe stack + recording
│   │   ├── matchService.ts       # Match queries + realtime
│   │   └── messageService.ts     # Chat messages + realtime
│   ├── stores/                   # Zustand state stores
│   │   ├── authStore.ts
│   │   ├── profileStore.ts
│   │   ├── swipeStore.ts
│   │   ├── matchStore.ts
│   │   └── messageStore.ts
│   ├── test/                     # Test utilities
│   │   ├── setup.ts              # Jest setup + mocks
│   │   ├── factories.ts          # Test data factories
│   │   └── mocks/                # Mock implementations
│   └── types/
│       └── database.ts           # TypeScript types
├── supabase/
│   └── migrations/
│       └── 001_initial_schema.sql  # Database schema + RLS + functions
├── app.config.ts                 # Expo configuration
├── eas.json                      # EAS Build profiles
└── .env.example                  # Environment variables template
```

## Features

- **Fighter Profiles**: Belt rank, weight class, gi/no-gi preference, home gym, bio, location
- **Smart Matching**: Filter by weight class range, belt range, distance, gi preference
- **Swipe Stack**: Tinder-style card swiping with gesture animations
- **Mutual Matching**: Automatic match creation when both fighters swipe right
- **Real-time Chat**: Instant messaging with Supabase Realtime
- **Location-based**: PostGIS-powered distance filtering and sorting
- **Dark Theme**: Full dark mode UI optimized for mobile

## Database

The app uses Supabase with PostgreSQL + PostGIS. The migration creates:

- **5 tables**: profiles, filter_preferences, swipes, matches, messages
- **Row Level Security**: All tables have RLS policies for data isolation
- **Auto-matching trigger**: Swipe insert trigger checks for mutual right swipes
- **`get_swipe_stack` function**: Server-side filtering by distance, belt, weight, and gi preference
