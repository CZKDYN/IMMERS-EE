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

## Restricted beta checkpoint

**December 7, 2026 · Draft PR #13**

The authenticated Cloudflare dashboard showed **Workers Free** as the active plan and listed `@cf/openai/gpt-oss-20b` in the model catalog. The local Wrangler session was unauthenticated. The live QA entrypoint is prepared for a loopback Worker with a remote AI binding and a local SQLite quota store. The standalone playground was inspected without submitting prompts. [Model documentation](https://developers.cloudflare.com/workers-ai/models/gpt-oss-20b/) · [Restricted beta commands](AI_SETUP_GUIDE.md#restricted-live-beta-on-loopback)

| Check | Observation |
| --- | --- |
| Curriculum retrieval | 743 passages loaded. Across the five categories, the expected lesson ranked first for 46 of 50 questions and appeared in the first four for all 50. The set includes Filipino and Taglish queries. |
| Component context and provenance | The local beta selected `asset:transformer:magnetic_core`. The first source card matched the approved transformer excerpt and selected component. Generated claims and their citation support still need live review. |
| Unsupported query and formula | The local beta reported insufficient references for the off-topic query. The transformer calculation returned `1.25 pu × 2 = 2.5 pu`. All nine formulas passed the deterministic suite. |
| Consent and private reference access | The local Worker returned reference search without consent or a valid beta code. The beta secret could not read administrator usage. The public document API returned 404. Retrieved content stayed in the untrusted data envelope in the local tests. |
| Quota and failure | Per-session, anonymous, cooldown, daily, and monthly checks passed in the automated suite. The isolated loopback Worker reserved one simulated provider attempt. The provider outage and then the exhausted quota both returned reference search. |
| Actual model behavior and accounting | **Pending local Cloudflare authorization.** Zero real inference calls were submitted. No live inference latency, actual provider token usage, generated language quality, or claim-level grounding results are available. |

The live suite is ready to exercise ten questions, two per active category, across English, Filipino and Taglish. It retains response text, cited passage IDs, API latency, AI binding latency, and aggregate provider-reported token counts where available. Its citation checks establish provenance. Use the expected-claim notes in the results for manual relevance and entailment review. The production bundle remains Phase 6, and the public PR preview reports disabled mode.
