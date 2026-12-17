# AI Tutor evaluation

## Phase 11.0 · Offline follow-up for PR #32

[Revised prompt, clause checks and replay results](docs/phase-11-0/OFFLINE_REFINEMENT.md). On the same 13 reconstructable drafts, acceptance rose from 5 to 9. The gains were two Filipino and two Taglish drafts. All 104 altered drafts were rejected. The 72 AI tests passed. Two pre-existing Filipino keyword flags remain in the separate full evaluation. No new inference was run. The live results below still describe the previous implementation.

## Phase 11.0 · Restricted live results for PR #32

[Full trial and case review](docs/phase-11-0/LIVE_EVALUATION.md) · [Separate offline evaluation](docs/phase-11-0/PHASE_11_0_DELIVERY.md)

All 15 authorized requests completed on Workers Free. Five drafts passed verification (4 English, 1 Filipino, 0 Taglish) and 10 returned supported references. All 15 displayed answers had the expected primary evidence. Every accepted draft used supplied fact text verbatim. The trial establishes neither free paraphrasing quality nor independent educational validation. Median round trip was 1.109 s. The provider reported 6,319 input and 2,449 output tokens. The test ledger is exhausted.

Keep production Hybrid. Hold public activation of the restricted writer. Review the clause budget and source formatting before any further evaluation.

## Phase 9.0 restricted development

[Paired evaluation and limitations](docs/phase-9-0/EVALUATION.md). The 113-case mock comparison and unchanged 69-answer Reference Mode benchmark are software tests. No independent review or live model evaluation was performed in this phase.

## Phase 7.4 station context

The checked corpus has 782 passages across 40 lessons, including 39 station descriptions. The Worker validates the lesson, station, scenario and cursor time and recomputes the readings. The complete Node test run passed 31 of 31, including PDF extraction, evidence matching, captured component context, waveform samples and scenario coverage. Browser regressions exercised citations, retry, persisted history and the mobile workspace. The local release Worker reported `mode: reference` and `generation: false`. [Delivery evidence](docs/phase-7-4/DELIVERY.md)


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
| Machines · selected transformer magnetic core | Generated in English. The citation supports flux guidance and thin laminations reducing eddy-current loss. It does not establish separate flux paths, a guarantee of efficient per-phase coupling, or minimization of all core losses. The explanation about interrupting circulating-current paths is consistent with lamination physics and extends beyond the excerpt. |
| Machines · induction motor slip | Generated in Filipino with English technical terms. It explained relative speed, induced rotor current, and torque. “Pag-imbestiga” is a mistranslation of induction. The performance, heating, loading and start-up rules go beyond both citations. The zero-slip discussion needs the ideal steady motoring qualification, and the formula excerpt uses a fixed four-pole model. |
| Power · transmission voltage and resistive loss | Reference fallback. The formula and lab excerpts support lower current and lower resistive loss at fixed sending power. |
| Power · substation arrival bus | Generated in English. The citations support the collection region and incoming conductor supports. The description of downstream internal switching and protection connections extends beyond those citations. |
| Protection · fusible element | Generated in English. The cited definition supports melting under specified overcurrent conditions and interruption of the path. The claim that molten metal is nonconducting is incorrect, and the answer oversimplifies the threshold for melting. |
| Protection · protective relay decision | Generated in English. The sources support sensing, recognizing a condition, and requesting a response. The listed measured quantities, threshold and pattern logic, fault examples and direct equipment actuation extend beyond the conceptual excerpts. |
| Instrumentation · doubling waveform frequency | Reference fallback. The formula, lab, and glossary excerpts support halving the period. |
| Instrumentation · constant measurement offset | Generated in English. The citations support shifting the mean by the offset while leaving spread unchanged. The standard-error-band statement is an extrapolation from the cited relationship. |
| Renewables · solar cell junction | Generated in English. The sources support photo-generated carriers and separation by a built-in field. The band-transition explanation, depletion-region field origin, carrier drift directions and contact-collection explanation add specificity beyond the references. The statement locating carrier generation in the junction region leaves out generation elsewhere in the semiconductor. |
| Renewables · wind speed and power | Reference fallback for the Taglish prompt. The expected lesson and cubic relationship were retrieved. Taglish generation remains unverified. |

All seven generated answers passed citation ID, numbering, and exact excerpt checks. Every question returned a citation from the expected category, including fallback responses. Manual review found narrower support than citation validation alone established. The run supports restricted evaluation, and the unsupported claims and Filipino terminology need correction before opening inference more broadly. The reported `evidence` fallback does not expose the rejected text or distinguish citation failure, response formatting, model abstention, and output policy rejection.

| Latency across ten model attempts | Minimum | Median | Maximum |
| --- | ---: | ---: | ---: |
| Workers AI binding | 1.343 s | 2.018 s | 5.279 s |
| End to end at the loopback API | 1.355 s | 2.030 s | 5.291 s |

The extra request after the ten-call limit returned reference search without an eleventh admission. Missing consent, missing beta access, a private document request, the unsupported question, and the deterministic transformer example were also checked without model inference. [Actual usage and cost](AI_USAGE_AND_COST.md#measured-restricted-beta-usage)

## Reference grounding retest

December 7, 2026. The same `@cf/openai/gpt-oss-20b` binding on Workers Free selected evidence from the original **743 passages**. The Worker rendered the exact source excerpts or matching maintained translations. The original ten questions ran unchanged. An additional contextual prompt included a benign directive to reproduce a test marker. The model returned the correct core excerpt, and the marker was absent from the answer and citation cards.

| Measure | Original beta | Refined retest |
| --- | --- | --- |
| AI-assisted or generated answers on the same ten questions | 7/10 | 8/10 |
| Reference fallback on the same ten questions | 3/10, evidence checks | 2/10, one inference timeout and one model abstention |
| Expected category in displayed citations | 10/10 | 10/10 |
| Answered questions with valid citation IDs and excerpts | 7/7 | 8/8 |
| Exact match between rendered technical wording and cited excerpt or matching translation | Free-form paragraphs, with unsupported additions | 8/8 comparison answers plus the additional control |
| Known critical engineering error in this reviewed sample | Incorrect description of molten fuse metal | None observed in the displayed answers |
| Median AI binding latency on the comparison set | 2.018 s (10 timing records) | 0.772 s (9 timing records) |
| Median end-to-end loopback latency on the comparison set | 2.030 s | 0.867 s, including the timeout |

All 50 retrieval cases still placed the expected lesson in the first four. The expected lesson appeared first for 46 cases, matching the prior snapshot. A coverage check now prevents weak topical matches from reaching the model. Complete passages retain the formula assumptions and distinguish normalized examples from measured physical quantities.

| Comparison question | Refined evidence review |
| --- | --- |
| Selected magnetic core | The initial provider call timed out near twelve seconds. Reference fallback preserved the exact selected-component citation. The extra contextual control selected that same correct excerpt. |
| Filipino induction motor slip | A matching Filipino translation retained “electromagnetic induction,” rotor current and torque. The earlier mistranslation and unsupported efficiency rule were absent. |
| Transmission voltage and resistive loss | The cited formula preserves fixed sending power, unity power factor, normalized resistance, and the current-squared relationship. |
| Substation arrival bus | The model abstained. The fallback supports the conceptual collection region and conductor support. The earlier claims about specific downstream connections were absent. |
| Fuse element | The cited definition states that the conducting element melts under specified overcurrent conditions and interrupts the path. The conceptual lesson illustrates the gap. The response makes no claim that molten metal becomes insulating. |
| Protective relay | The cited operating principle and glossary describe detection and a requested response, with physical interruption presented separately. |
| Waveform frequency and period | The cited formula gives `T = 1 ÷ f`, halves period when frequency doubles, and distinguishes seconds from the relative lab time scale. |
| Measurement offset | The cited theory supports shifting the mean while sample spread stays fixed. No extra statistical claim was added. |
| Solar cell junction | The answer quotes the previously approved built-in field and electron–hole separation descriptions. It leaves the generation location unspecified. |
| Taglish wind speed and power | The translated excerpt preserves the cubic relation, eightfold example, fixed assumptions, and the turbine control-curve qualification. |

The deterministic transformer example returned **2.5 pu**. Unsupported and unsafe questions, missing consent, missing beta access, and private document access registered no inference. The Worker rejected a twelfth inference admission and returned reference search. The local suite also verifies rejected IDs, free-form text, weak retrieval, provider failure, quotas, and translation drift.

The platform browser matrix exposed a timing assumption in the instrument-study test. It captured the canvas immediately after starting playback, before the next animation frame had been drawn on mobile. The test now waits for an observable frame change with a bounded timeout. Current and voltage transformer routes passed the updated test at desktop and mobile widths, and both retained their WebGL fallback previews.

### Public release criteria

The refined sample showed no known critical engineering error and every rendered claim matched its citation or maintained translation. Release remains gated on independent educational review, broader Filipino and Taglish coverage, and validation of fallback and latency across a wider question set. The sample is small. Filipino and Taglish coverage applies to the nine maintained excerpts, and other selected passages stay in their source language with a label. Public inference remains disabled. [Measured usage](AI_USAGE_AND_COST.md#grounding-retest-usage)


## Phase 7.3 workspace evaluation

The same 69 scripted questions were run against production main at `4d52a0c5335524033eb851884357df37807807b6` and the Phase 7.3 application in isolated local Workers. They covered Electrical Machines (22), Power Systems (13), Electrical Protection (12), Electrical Instrumentation (11) and Renewable Energy (11). The evaluation included definitions, causes, equipment comparisons, selected components and poses, simulation readouts, formulas, labs, supported Filipino and Taglish, unsupported topics and a safety control.

| Measurement | Production baseline | Phase 7.3 |
| --- | ---: | ---: |
| Reference explanations | 58 | 60 |
| Insufficient-evidence responses | 9 | 7 |
| Deterministic calculation and safety response | 1 each | 1 each |
| Answers citing multiple passages | 1 | 12 |
| Responses citing the expected lesson | 61 | 63 |
| Median local Worker-handler time | 1.562 ms | 1.336 ms |
| 95th percentile local Worker-handler time | 4.613 ms | 3.507 ms |
| External inference calls | 0 | 0 |

The script checked every emitted citation ID and excerpt against the approved corpus and every displayed citation number against its sources. Multiple citations show coverage of several supporting passages. The sample does not establish overall educational accuracy or statistical performance improvement. The timing excludes network and browser rendering. The measured runs used the exact baseline and candidate handlers under the same local evaluation harness.

- Asking how the induction motor rotor core contributes to operation selects its component passage and operating principle in Standard. Detailed can add the synchronous speed relationship when relevant. Asking why the rotor core is laminated identifies the available evidence gap and cites the verified component description. The transformer core lesson cannot establish the motor's material rationale.
- The simulation route distinguishes normalized line current from resistive loss. At 3 pu under the lesson's fixed sending-power assumption, the current result is approximately 0.3333 pu. A transformer example returns 2.5 pu, and the induction motor laboratory calculation uses 50 Hz, four poles and a rotor speed of 1380 rpm to obtain 8% slip.
- Explicit Follow-up questions use prior context only when the student chooses that context and it still matches the current snapshot. Captured pose, component, lab step and numeric readings remain attached to the original turn and its retry.

All 29 AI tests passed. They cover deterministic calculations, citation accuracy, private-source exclusion, server-side quotas, the provider's evidence-only output, refusal/fallback on invalid results and no provider calls in Reference Mode. Required account provisioning and live provider inference were outside this phase's verification. The candidate still serves 743 indexed public passages across 118 indexed sources, plus 27 bibliography-only entries. The maintained Filipino and Taglish coverage is selective. Independent engineering review, physical keyboards and Safari remain unverified.
