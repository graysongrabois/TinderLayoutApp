# Home Screen Studio: the swipe version

A prototype for designing an iPhone home screen by swiping through layouts, like a dating app.

![Step one](docs/onboarding.png)

## Why I built it
Designing a layout from a blank screen is hard. Saying "yes" or "no" to one is easy. So the app shows you full layouts and you swipe. The idea is for it to learn what you like.

## What works
- Picking the apps you use most
- Swiping through layouts, with several screens on each card
- Editing folders, and moving apps in and out of the App Library
- Seeing where every app will end up before anything changes

## What doesn't
This is only the front end, with sample layouts. It doesn't talk to a phone or to an AI. I built that part separately.

## Run it
```
npm install
npm run dev
```

Everything is in [`src/HomescreenTinder.jsx`](src/HomescreenTinder.jsx). Built with React and Vite, with help from Claude Code. The design follows Google's People + AI Guidebook: show what the AI did, explain why, and let the person decide.
