# TinderLayoutApp

A web app for designing iOS homescreen layouts using a Tinder-style swipe interface.

## What it does

Users swipe through iPhone mockup cards showing different layout "vibes" (Minimalist, Social First, Productivity, Night Mode, Wellness, and more). The app collects structured signals across a 4-step onboarding flow and a swipe phase, then will use Claude AI to generate personalized layout recommendations based on the user's real installed apps.

## Current state

**Built and working:**
- 4-step onboarding: anchor selection → first screen review → App Library gate → prompt
- Tinder-style swipe cards with drag physics, SAVE/SKIP stamps, card depth stack
- Multi-screen navigation within each card (arrows to browse Screen 1 → Screen 2 → App Library)
- Feedback dots ("Good app picks" / "Layout feels right") with consequence notes
- Uncertainty chips per layout ("Claude wasn't sure about: X Y")
- Folder editor — move apps between standalone, named folders, and App Library
- Session Review with "What Claude learned this session" banner
- My Layouts — permanent collection, always seeded with current device layout
- Side panel showing where every app will be placed

**Not yet built:**
- Real Claude API integration (claude-opus-4-8, adaptive thinking, streaming)
- "Claude is Learning" live panel during folder edits
- Real iPhone connection (reads hardcoded ORIGINAL_LAYOUT, not device)
- Backend / persistence (all state is in-memory React state)
- Layout generation (Generate button restarts tinder mode, no AI call yet)
- Send to Phone (placeholder)

## Tech stack

- React + Vite (JSX, no TypeScript)
- No external UI library — all inline styles
- AI integration planned: `@anthropic-ai/sdk`, model `claude-opus-4-8`, adaptive thinking, streaming

## Structure

```
src/
  HomescreenTinder.jsx   — entire app (~1200 lines)
  App.jsx                — entry point
AGENT_BRIEFING.txt       — full project context for AI agents
Human Centered AI Principles.rtf  — PAIR Guidebook design guidelines applied
```

## Run locally

```bash
npm install
npm run dev
```

## Design principles

Implements Google PAIR Guidebook guidelines (G01, G02, G10, G11, G13, G15, G16) for human-centered AI — every AI action is explained, every consequence is surfaced, and the user controls what gets pushed to their phone.
