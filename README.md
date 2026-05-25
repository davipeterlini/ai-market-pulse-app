# AI Market Pulse

Real-time AI industry intelligence dashboard. Aggregates market insights, model benchmarks, trending topics, and technical resources powered by Google Gemini AI with web search grounding.

## Features

- **Dashboard Panel** - Market sentiment gauge, AI Model Benchmark Table, Radar and Bar charts
- **Insights Panel** - Free-text topic analysis with 3 lenses (Economic/Technical/Strategic)
- **Learning Panel** - Trending AI keyword cloud, 6 curated learning resources
- **GitHub Panel** - AI-powered repository discovery with language/license filters
- **Deep Learning Panel** - Papers, market news, research blogs
- **Research Panel** - Technical search with structured results
- **Docs Panel** - GitHub repository browser with markdown rendering

## Tech Stack

- React 19 + TypeScript
- Vite 6
- Tailwind CSS 3
- Recharts (visualizations)
- @react-oauth/google (Google OAuth)
- Vitest (testing)

## Setup

```bash
npm install
npm run dev
```

## Environment Variables

Copy `.env.example` to `.env` and configure:

```
VITE_GOOGLE_CLIENT_ID=your_google_oauth_client_id
GEMINI_API_KEY=your_gemini_api_key (optional)
```

## Scripts

```bash
npm run dev          # Development server
npm run build        # Production build
npm run test         # Run tests
npm run test:run     # Run tests once
npm run test:coverage # Coverage report
npm run lint         # Linter
```

## Docker

```bash
docker build -t ai-market-pulse .
docker run -p 8080:8080 --env-file .env ai-market-pulse
```