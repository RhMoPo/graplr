# Graplr — Vision & Product Plan

**Chess.com meets Tinder for Brazilian Jiu-Jitsu.**

A competitive BJJ platform where fighters find training partners, challenge each other, build an ELO rating, and eventually compete in wager matches.

---

## Core Concept

Graplr starts as a matchmaking app for BJJ fighters, then layers on a competitive rating system and paid challenges. The key differentiator is treating rolling like a ranked game — every match can count toward your rating.

---

## Key Features

### 1. Discovery (Swipe Stack)
- Tinder-style swiping to find training partners nearby
- Filter by weight class, belt rank, gi/nogi preference, distance
- Mutual right swipe creates a chat connection
- Toggle between **Rated**, **Unrated**, and **Wager** match intent

### 2. Challenge System
- Create a challenge via a wizard:
  - **Type** — Open mat / Drilling / Competition prep / Open challenge
  - **When & Where** — Date, time, gym
  - **Who** — Belt range, weight range, gi/nogi preference
  - **Details** — Free text description
- Challenges appear in a feed (or mixed into the swipe stack)
- Anyone matching the criteria can accept
- Acceptance creates a chat for coordination
- Challenger can approve/decline applicants

### 3. ELO Rating System
- Inspired by chess.com — every fighter gets a numerical rating
- Separate ratings for:
  - **Gi** and **No-Gi** (like chess has bullet/blitz/rapid)
  - Potentially weight-class-adjusted ratings
- Rating changes based on:
  - Opponent's rating (beating a higher-rated opponent = bigger gain)
  - Result type (submission vs points vs decision)
  - Win/loss/draw
- BJJ belts are coarse (5 ranks) — ELO adds granularity within each belt
- Leaderboards (global, local, by gym, by weight class)
- Rating history and trends over time

### 4. Match Result Reporting
- After a challenge/match, both players report the result
- Result types: Submission, Points, Decision, Draw, No Contest
- Both players must confirm (or dispute)
- Dispute resolution:
  - Video upload as evidence
  - Gym/referee verification (especially for wager matches)
  - Start with honor system for unrated, stricter for rated/wager

### 5. Wager Matches (Paid Challenges)
- Real-stakes matches where fighters put money on the line
- **ELO gating** — must reach a minimum rating to unlock wager matches
  - Prevents brand new accounts from gambling
  - Gives players something to grind toward
- Escrow system holds stakes until result is confirmed
- Revenue model: platform takes a small cut of each wager
- Consider starting with **credits/tokens** instead of real cash to simplify legal
- Legal considerations:
  - Gambling regulations vary by jurisdiction
  - May need gaming licenses in some regions
  - Terms of service and age verification required
  - Consult legal counsel before launch

### 6. Chat & Messaging
- Real-time messaging between matched/challenged fighters
- Typing indicators and read receipts
- Coordinate logistics (time, place, rules)
- Post-match discussion

### 7. Fighter Profile
- Display name, photos, bio
- Belt rank with stripes, weight class
- Gi/No-Gi preference
- Home gym and location
- ELO rating (gi and nogi)
- Match history and win/loss record
- Badges and achievements

---

## Tab Structure

| Home | + Challenge | Chats | Profile |
|------|------------|-------|---------|
| Swipe stack with rated/unrated/wager toggle | Challenge creation wizard | Conversations from matches and accepted challenges | Profile, stats, settings |

---

## Build Phases

### Phase 1 — Prototype (current)
- [x] Auth (email/password)
- [x] Profile creation and editing
- [x] Swipe stack with filtering
- [x] Mutual match detection
- [x] Real-time chat with read receipts
- [x] Photo management
- [x] Block and report
- [ ] Restructure tabs (Home, +, Chats, Profile)
- [ ] Challenge wizard (create a challenge)
- [ ] Challenge feed / discovery
- [ ] Accept/decline flow

### Phase 2 — Match Results & Ratings
- [ ] Post-match result reporting UI
- [ ] Both-player confirmation flow
- [ ] ELO calculation engine
- [ ] Rating display on profiles
- [ ] Match history
- [ ] Basic leaderboard

### Phase 3 — Competitive Features
- [ ] Separate gi/nogi ratings
- [ ] Detailed stats (submission types, win streaks, etc.)
- [ ] Gym profiles and gym leaderboards
- [ ] Achievement badges
- [ ] Rating history graphs

### Phase 4 — Wager System
- [ ] Payment integration (Stripe Connect or similar)
- [ ] Credit/token system
- [ ] Escrow for wager stakes
- [ ] ELO gating for wager access
- [ ] Enhanced dispute resolution (video evidence, referee verification)
- [ ] Legal compliance (jurisdiction-specific)

### Phase 5 — Growth & Polish
- [ ] OAuth (Google/Apple sign-in)
- [ ] Push notifications
- [ ] App Store / Play Store release
- [ ] CI/CD pipeline
- [ ] Onboarding improvements
- [ ] Image optimization
- [ ] Offline support

---

## Open Questions

- Should challenges appear in the swipe stack or have their own feed?
- How to handle cross-gym etiquette (drop-in fees, gym policies)?
- Should ELO be visible to everyone or opt-in?
- How to prevent rating manipulation (boosting, sandbagging)?
- Credit-based wagers vs real money — which first?
- Should there be team/gym challenges (e.g. gym vs gym)?
- Tournament bracket feature?

---

## Revenue Model Ideas

- **Wager commission** — small % cut of each paid challenge
- **Premium subscription** — advanced stats, unlimited challenges, priority matching
- **Gym partnerships** — featured gyms, promoted open mats
- **Event hosting** — in-app tournament creation and management

---

*This is a living document. Updated as ideas solidify during prototyping.*
