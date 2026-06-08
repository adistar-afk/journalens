# JournaLens

JournaLens is an AI tour guide for people standing in front of something old and beautiful with no idea what they are looking at.

Google Maps gets you to the monument, then stops. JournaLens picks up from there: it generates a walking tour, lets each checkpoint become its own chat, analyzes photos of carvings or architectural details, and turns the visit into a personal journal.

Built with Joel Dsouza over a weekend for Google DeepMind's "Vibe Code with Gemini 3 Pro" hackathon.

[Try the AI Studio demo](https://ai.studio/apps/drive/1LwY6Q8drKTPLts9972lS8kPV9sPvZVkN) · [Read the build note](https://www.aditya.build/work/journalens)

![JournaLens Annotation Mode: a labelled sketch generated from a temple corridor photo.](assets/cover.webp)

## What It Does

- Generates a walking tour for a monument or cultural site.
- Creates checkpoints with things to notice and questions to ask.
- Opens contextual chat for each checkpoint.
- Analyzes uploaded photos with Gemini.
- Generates annotated field-journal style sketches from images.
- Produces a recap journal at the end of the visit.

## Product Flow

### 1. Generate A Walking Tour

JournaLens creates a route with checkpoints and a few things worth noticing at each stop.

![JournaLens walking tour checkpoint list.](assets/tour.webp)

### 2. Capture What You Cannot Name

Upload a photo of a carving, symbol, architectural motif, or detail. Gemini explains what it is and why it matters.

![JournaLens photo capture and explanation screen.](assets/capture.webp)

### 3. Leave With A Journal

The app turns the visit into a personal journal: checkpoints, annotated images, and the highlights of what you understood.

![JournaLens finished travel journal.](assets/journal.webp)

## Why I Built It

The product bet was simple: a tourist does not only need directions. They need context at the exact moment curiosity appears.

JournaLens was also my first real AI-assisted build. I had spent years as a PM working through requirements, Figma, and engineering handoff. This was the first time I sat with a model and built a working product directly from the product idea.

## Tech Stack

- React
- TypeScript
- Vite
- Gemini API via `@google/genai`

## Running Locally

Prerequisite: Node.js.

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a local environment file:

   ```bash
   cp .env.example .env.local
   ```

3. Add your Gemini API key to `.env.local`:

   ```bash
   GEMINI_API_KEY=your_key_here
   ```

4. Start the app:

   ```bash
   npm run dev
   ```

The local dev server runs on `http://localhost:3000`.

## Notes

This is a hackathon build and proof-of-work artifact, not a polished production product.
