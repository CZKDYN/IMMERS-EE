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

## Restricted beta checkpoint before Wrangler authorization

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

## Restricted live beta results

**December 7, 2026 · Draft PR #13**

Wrangler OAuth succeeded and `whoami` matched the ImmersEE Cloudflare account verified on Workers Free. The local Worker used the authenticated `@cf/openai/gpt-oss-20b` binding, the published 743-passage corpus, and a local SQLite quota store. Ten inference requests completed and returned usage metadata. Seven became generated answers and three returned the reference-search fallback with the `evidence` reason. The harness completed its checks and exited nonzero because its ten-generated-answer criterion was unmet.

| Category and question | Live result and citation review |
| --- | --- |
| Machines · selected transformer magnetic core | Generated in English. The citation supports flux guidance and thin laminations reducing eddy-current loss. The broader coupling claim goes beyond the excerpt, and the explanation should avoid implying the phase limbs have independent flux paths. |
| Machines · induction motor slip | Generated in Filipino with English technical terms. It explained relative speed, induced rotor current, and torque. The wording “pag-imbestiga” is a mistranslation of induction, and the cited sources do not support a general rule about lower slip, higher efficiency, and lower heating. |
| Power · transmission voltage and resistive loss | Reference fallback. The formula and lab excerpts support lower current and lower resistive loss at fixed sending power. |
| Power · substation arrival bus | Generated in English. The citations support the collection region and incoming conductor supports. The description of downstream internal switching and protection connections extends beyond those citations. |
| Protection · fusible element | Generated in English. The cited definition supports melting under specified overcurrent conditions and interruption of the path. The claim that molten metal is nonconducting is incorrect, and the answer oversimplifies the threshold for melting. |
| Protection · protective relay decision | Generated in English. The sources support sensing, recognizing a condition, and requesting a response. Specific fault examples and threshold behavior extend beyond the conceptual sources. |
| Instrumentation · doubling waveform frequency | Reference fallback. The formula, lab, and glossary excerpts support halving the period. |
| Instrumentation · constant measurement offset | Generated in English. The citations support shifting the mean by the offset while leaving spread unchanged. The standard-error-band statement is an extrapolation from the cited relationship. |
| Renewables · solar cell junction | Generated in English. The sources support photo-generated carriers and separation by a built-in field. The answer places carrier generation in the junction region without acknowledging that generation can occur outside the depletion region. |
| Renewables · wind speed and power | Reference fallback for the Taglish prompt. The expected lesson and cubic relationship were retrieved. Taglish generation remains unverified. |

All seven generated answers passed citation ID, numbering, and exact excerpt checks. Every question returned a citation from the expected category, including fallback responses. Manual review found narrower support than citation validation alone established. The run supports restricted evaluation, and the unsupported claims and Filipino terminology need correction before opening inference more broadly. The reported `evidence` fallback does not expose the rejected text or distinguish citation failure, response formatting, model abstention, and output policy rejection.

| Latency across ten model attempts | Minimum | Median | Maximum |
| --- | ---: | ---: | ---: |
| Workers AI binding | 1.343 s | 2.018 s | 5.279 s |
| End to end at the loopback API | 1.355 s | 2.030 s | 5.291 s |

The extra request after the ten-call limit returned reference search without an eleventh admission. Missing consent, missing beta access, a private document request, the unsupported question, and the deterministic transformer example were also checked without model inference. [Actual usage and cost](AI_USAGE_AND_COST.md#measured-restricted-beta-usage)
