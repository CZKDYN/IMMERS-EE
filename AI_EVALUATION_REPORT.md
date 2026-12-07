# AI Tutor evaluation

**Snapshot** · December 7, 2026 · Phase 7 branch

## Retrieval evaluation

The repository fixture has 50 questions, ten per active category. The test measures whether a retrieved passage maps to the expected active lesson. It uses questions without lesson hints, including two mixed-language questions. It measures retrieval relevance and route validity. It does not grade the educational accuracy of AI-generated prose.

| Category | Expected lesson first | Expected lesson in first four |
| --- | ---: | ---: |
| Electrical Machines | 10/10 | 10/10 |
| Power Systems | 9/10 | 10/10 |
| Electrical Protection | 9/10 | 10/10 |
| Electrical Instrumentation | 9/10 | 10/10 |
| Renewable Energy | 9/10 | 10/10 |
| Total | 46/50 | 50/50 |

A local run measured about 0.5 ms median and 2.2 ms p95 for in-process lexical retrieval. This excludes HTTP, Worker cold starts, browser layout and provider inference. Ranking is weaker when related lessons share vocabulary. Long paraphrases, Filipino and Taglish vocabulary coverage, source entailment, and real-response latency need broader evaluation.

## Automated tests

- 17 API and ingestion cases passed locally, including real Poppler extraction for original PDF fixtures. Tests checked printed-page metadata separately from PDF page index, textless-page detection, authorization, versioning, review and retirement.
- Deterministic checks cover all nine formula cards, sample values, domain boundaries, substitution and units. The tutor reuses the curriculum calculations.
- Defensive checks covered request validation, organization of untrusted document text, protected assessments, hazardous scope classification, fabricated citations, unsupported questions, anonymous and global limits, separate administrator permissions, provider failure and reference fallback.
- A Workers AI adapter fixture checked the response contract and token metadata. SQLite admission logic was exercised with concurrent calls. No live inference was requested or billed.
- A local Chromium browser run checked route isolation, keyboard focus, copied references, new and saved conversations, clearing history, component and simulation handoff, formula links, formative practice, responsive light/dark layouts, error/retry/cancel and lesson progress with tutor disabled. Mobile used browser emulation.

## Review still needed

An instructor should review original reference passages and evaluate representative answers in English, Filipino and Taglish against a written rubric for factual correctness, units, assumptions, citation support and safe educational scope. Actual account entitlements, a real provider’s response behavior and quota telemetry need an owner-approved restricted beta. Physical-device and Safari testing remain pending. The tutor’s automated tests supply evidence about the prototype and do not constitute educational validation.

[Cost estimates](AI_USAGE_AND_COST.md) · [Activation requirements](AI_SETUP_GUIDE.md)
