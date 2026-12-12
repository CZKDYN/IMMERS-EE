# Phase 9.2 · Multilingual context repair and expanded live trial

12 December 2026 · 13:29–13:31 Singapore time · Local implementation `06933573aff09f9d1741f949dc4a140cf5eeb73b`

**The four previously failing lab cases now give the full slip definition.** All 20 student-facing answers in this run agreed with the assigned engineering checks. The Worker accepted 17 generated responses and served three localized reference answers when drafts failed validation. Keep production in Reference Mode.

[Answer and source review](EXPANDED_ANSWERS.md) · [Timing and usage](expanded-metrics.json) · [Filipino screenshot](live-motor-stator-fil-390.png) · [Taglish screenshot](live-motor-stator-taglish-390.png) · [Initial trial](EVALUATION.md)

## What changed

In the previous trial, “Ano ang slip sa induction motor?” in the lab returned a general description of positive slip. Retrieval deliberately preserves lab and selected-component context. Only English had an explicit definition rule in the answer planner. Study modes could also intercept the same question.

The shared definition rule now routes the complete question to the approved slip entry in both restricted synthesis and Reference Mode. The laboratory and selected component remain in the snapshot. The ratio is (synchronous field speed − rotor speed) / synchronous speed. A 50 Hz four-pole example with 1,500 rpm synchronous speed and 1,380 rpm rotor speed has 8% slip. The answer identifies the normalization even when a component is selected.

Offline regression covered English, Filipino and Taglish in the lesson, Explore lab, and Explore lab with the cutaway stator selected. All nine combinations passed restricted fixture, Reference Mode, withheld-consent and simulated outage checks. The exact question also passed in Guide Me, Experiment, Compare and Solve modes. Separate cases protected the component function, current reading, hint, assessment, quiz and slip-purpose paths.

The broader review found two related gaps. Resistive loss now has complete Filipino and Taglish reference text locked to its original glossary excerpt. A direct comparison of measurement accuracy and precision now cites both registered definitions in the measurement uncertainty lesson. No evidence validator, model allowance, public configuration, lesson engine or asset changed.

## Expanded sample

The trial used synthetic questions, eight in English, six in Filipino and six in Taglish. The two selected-stator requests were submitted through the 390 px Chromium Tutor while Experiment mode was active. The remaining 18 used the same HTTP handler with explicit lesson contexts. Each category had four requests. These are targeted checks, not a representative sample of student usage.

| Category | Generated | Reference | Engineering checks on displayed responses |
|---|---:|---:|---|
| Electrical Machines | 4 | 0 | All four Filipino and Taglish lab cases described the field–rotor difference divided by synchronous speed. The 1,380 rpm reading and Explore step remained attached, including the selected stator cutaway. |
| Power Systems | 2 | 2 | Both localized loss definitions gave heat dissipation and I²R. At fixed sending power and unity power factor, higher voltage reduces line current and loss. Distribution used the shared supply and branch model. |
| Electrical Protection | 4 | 0 | The fuse examples described interruption under specified overcurrent conditions. The breaker separates contacts. Relay sensing, decision and signaling remained distinct from interruption. |
| Electrical Instrumentation | 3 | 1 | Both period answers described one cycle. Doubling frequency halves period. Accuracy compares to a reference and precision compares repeated readings under the same conditions. |
| Renewable Energy | 4 | 0 | Both wind answers retained density, swept area, efficiency and cubic dependence. The junction field separates carriers. The inverter example distinguishes DC input from the illustrative sinusoidal AC output. |

### Citations and fallback behavior

All 37 inline markers resolved to the intended source entries. The 35 answer-level entries covered 21 distinct published passages. Distribution and inverter each reused one source for both statements. Each ID, section, source record and exact excerpt was checked against the local corpus. Sentence meanings were reviewed against those passages and the conditions above.

Both resistive-loss drafts and the Filipino period draft returned the Worker’s evidence rejection code. All three displayed the localized reference response with its correct glossary citation. They count as provider attempts and reference answers. The wrapper did not retain the rejected text, so the precise wording that triggered rejection is unknown. The safety threshold remained intact and no retry was made. An additional offline regression injects unsupported sentences and checks cited fallback in both languages across all five categories.

The composer chooses from reviewed phrase groups. Sixteen of the 20 displayed responses exactly matched the first-choice offline fixture. This small trial cannot establish general model reasoning, native-language fluency or independent academic validation. Other phrasings may use a reference answer. Mobile behavior was emulated.

## Access and performance

The test used a loopback-only Wrangler Worker with local assets and SQLite quota storage. Only [Workers AI GPT-OSS-20B](https://developers.cloudflare.com/workers-ai/models/gpt-oss-20b/) was remote. Consent, temporary evaluator code, a separate local gate and a one-call permit were required. This isolated trial had 20 global daily and monthly admissions, 20 per anonymous identity, five per session, a four-second cooldown, a 384-token output ceiling and a 12-second deadline. No provider calls occurred for 12 additional control requests covering no consent, absent or invalid code, assessment, private material, deterministic comparison, cooldown, session and exhausted quota.

Median submission-to-response time was 1,343.5 ms, with a nearest-rank p95 of 1,702 ms and range of 812–1,814 ms. This combines browser submissions and HTTP requests. Median binding time was 1,330.5 ms. The local ledger recorded 20 admissions and 20 measurements with 8,489 input and 3,019 output tokens.

Cloudflare analytics matched all 20 events by token pair and timestamp within three seconds. Each event had a sample interval of one. Median provider inference time was 1,273.5 ms. The UTC-day totals rose from 257.6725 to 494.3541 Neurons through 05:34:07 UTC. The delta of 236.6816 Neurons matched the individual events and used about 2.37% of the [daily 10,000-Neuron free allocation](https://developers.cloudflare.com/workers-ai/platform/pricing/).

The account owner previously confirmed Workers Free. Wrangler could query AI model availability and usage, while the subscriptions endpoint returned HTTP 403. There was no independent billing-plan read, upgrade, credit purchase or paid provisioning. Production returned `{"mode":"reference","generation":false}` before, during and after testing. The temporary test credentials were removed and the local Workers stopped. No push, merge or deployment was performed.

## Validation

All 55 automated Tutor tests passed. The three browser suites were rag-browser-flow (restricted fixture), study-flow (Reference Mode) and tutor-context-flow (Reference Mode). Type checks, lint, corpus validation, production build and Wrangler dry run passed. The production dependency audit reported zero known vulnerabilities. The dry run listed only static assets and the Reference Mode variable.

For further review, prioritize independent bilingual educator feedback on the power and waveform terminology. Keep unsupported responses on the reference path.
