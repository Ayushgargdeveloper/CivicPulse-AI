# Impact analytics

Phase 9 connects the public impact dashboard to the same issue data used by reporting, community verification, and authority workflow.

## What is included

- `/impact` loads live Firestore issues for signed-in users.
- Demo impact data remains available as a fallback when no live reports exist.
- Metrics now reflect the active issue dataset:
  - reports validated
  - median resolution or queue age
  - citizen supports
  - transparency coverage
- Charts show queue movement and issue category mix.
- The SLA attention queue highlights unresolved issues with higher age and severity.
- Status coverage shows distribution across the issue lifecycle.

## Still pending

This phase does not add geospatial map clustering, public unauthenticated sharing, or exportable reports. Those can be added in later transparency phases.
