# Gemini AI Agents

Phase 5 adds Gemini-powered civic report analysis.

## Environment

Add this server-only key to `.env.local`:

```env
GEMINI_API_KEY=
```

Do not prefix it with `NEXT_PUBLIC_`.

## Workflow

The route `POST /api/ai/analyze-report` receives report fields and an optional image. It asks Gemini to produce a structured result for:

- Vision Agent: category and visual evidence.
- Validation Agent: image-description match.
- Duplicate Detection Agent: duplicate search hint.
- Priority Agent: severity, urgency, and priority.
- Resolution Agent: department, next action, and summary.

## Phase Boundary

This phase analyzes and stores AI output with new issue reports. It does not yet run background re-analysis, live duplicate search, community verification, maps, or authority workflow automation.
