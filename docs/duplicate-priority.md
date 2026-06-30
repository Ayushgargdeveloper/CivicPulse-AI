# Duplicate Detection and Priority

Phase 6 adds deterministic duplicate detection and priority scoring before creating an issue report.

## Duplicate Detection

The report form queries recent issues in the same category, filters by ward, and scores likely duplicates using title, location, and description token overlap.

Duplicate output stored on each issue:

- `duplicateFound`
- `duplicateCount`
- `recommendedAction`
- top candidate IDs, titles, locations, and match scores

## Priority Scoring

Priority combines:

- Gemini severity
- Gemini urgency
- Issue category weight
- Duplicate count boost
- Community confirmation boost
- Report age boost

New reports store:

- `priority`
- `priorityScore.score`
- `priorityScore.factors`

## Phase Boundary

This phase does not yet let users support an existing duplicate report. That belongs to Phase 7 community verification.
