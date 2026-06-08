# JournaLens

JournaLens is an AI tour guide for people standing in front of something old and beautiful with no idea what they are looking at.

Google Maps gets you to the monument, then stops. JournaLens picks up from there: it generates a walking tour, lets each checkpoint become its own chat, analyzes photos of carvings or architectural details, and turns the visit into a personal journal.

Built with Joel Dsouza over a weekend for Google DeepMind's "Vibe Code with Gemini 3 Pro" hackathon.

## What It Does

- Generates a walking tour for a monument or cultural site.
- Creates checkpoints with things to notice and questions to ask.
- Opens contextual chat for each checkpoint.
- Analyzes uploaded photos with Gemini.
- Generates annotated field-journal style sketches from images.
- Produces a recap journal at the end of the visit.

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

## Demo

AI Studio demo:

https://ai.studio/apps/drive/1LwY6Q8drKTPLts9972lS8kPV9sPvZVkN

## Notes

This is a hackathon build. The repo is public as proof of work, not as a polished production product.
