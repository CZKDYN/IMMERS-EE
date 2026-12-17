# Phase 11.0 · Restricted live evaluation

[PR #32](https://github.com/CZKDYN/IMMERS-EE/pull/32) · tested commit `ac877253d0967a9ec0caab38cf2b00d7eb1d0a2c` · 17 December 2026, 17:14–17:15 UTC (18 December local time)

**Hold public activation.** All 15 calls reached [Cloudflare's GPT-OSS 20B](https://developers.cloudflare.com/workers-ai/models/gpt-oss-20b/). The Tutor displayed five verified model responses and ten supported reference fallbacks. The cooperative offline fixture accepted 98.4% of drafts. The live verifier accepted only 33.3%. The learner still received an answer in all cases, but expanding generative access is unwarranted.

## Results

| Language and task | Accepted | Reference fallback | Expected citation | Median round trip |
| --- | ---: | ---: | ---: | ---: |
| English topic | 4/5 | 1/5 | 5/5 | 995 ms |
| Filipino explanation | 1/5 | 4/5 | 5/5 | 1,295 ms |
| Taglish follow-up | 0/5 | 5/5 | 5/5 | 1,017 ms |
| Total | 5/15 | 10/15 | 15/15 | 1,109 ms |

- All 15 requests returned within five seconds. Median binding time was 1,098 ms. The slowest round trip and nearest-rank p95 were both 3,057 ms. The local client measured the Worker request excluding the intentional cooldown. These are development binding timings, not browser or production latency.
- The five accepted drafts took a median 995 ms. All ten reference fallbacks followed a completed model call (median 1,152.5 ms). All were marked `evidence`. No provider outage or quota failure occurred. Fallback still consumes the initial inference allowance.
- All 19 displayed source entries matched the approved excerpts, titles and URLs and had inline markers. Each answer contained the expected primary passage. Reviewing the displayed text against the 15 intended relationships found no obvious technical contradiction. The first answer describes relative motion and torque but leaves the three-phase stator's rotating field implicit. The wind answer leads with cubic scaling before describing the energy path. These are depth and ordering limitations. No instructor accuracy or fluency score is claimed.
- Three accepted outputs used two distinct sources. **All five accepted outputs reproduced supplied fact text verbatim** before citation insertion. This run demonstrated source combination but did not demonstrate accepted original paraphrasing. All five Taglish replies preserved the prior subject through fallback. Language and prompt type vary together, so this sample cannot isolate a language effect.
- Every response had a paragraphs array. For cases 2–15 the test wrapper also recorded source shape and exact fact matches. Cases 2 and 5 exceeded the two-clause budget, case 6 lacked usable source lists, and cases 8, 14 and 15 included a three-source paragraph. Other rejected drafts included punctuation or clause joins inconsistent with the constrained grammar. Case 1 has only the verifier's evidence reason. Multiple issues can coexist. A rejected draft need not be factually false.

## Per-case observations

Each category used one English topic, one Filipino explanation and one Taglish “Explain mo pa.” with a fixed prior subject. The table describes the displayed relationship. Times include reference recovery where applicable.

| # | Area and subject | Language | Route | ms | Input / output tokens | Checked relationship |
| ---: | --- | --- | --- | ---: | ---: | --- |
| 1 | Machines · three-phase induction | EN | Reference | 3057 | 490 / 237 | Relative motion, induced rotor current and torque |
| 2 | Machines · single-phase induction | FIL | Reference | 1295 | 438 / 146 | Symmetric cage, opposing fields and zero net starting torque |
| 3 | Machines · DC motor | MIX | Reference | 1172 | 428 / 125 | Current reversal each half-turn and torque direction |
| 4 | Power · system overview | EN | Accepted | 902 | 403 / 113 | Network connects generation and consumers |
| 5 | Power · generation | FIL | Reference | 2069 | 444 / 361 | Shaft motion and energy conversion |
| 6 | Power · transmission | MIX | Reference | 903 | 423 / 102 | Doubling current quadruples loss at fixed resistance |
| 7 | Protection · fundamentals | EN | Accepted | 724 | 408 / 103 | Selective isolation where possible |
| 8 | Protection · breaker | FIL | Reference | 1597 | 427 / 356 | Open contacts interrupt the ideal path |
| 9 | Protection · fuse | MIX | Reference | 994 | 422 / 117 | Excessive current can heat and melt the element |
| 10 | Renewables · PV system | EN | Accepted | 995 | 407 / 115 | Light conversion and junction separation |
| 11 | Renewables · solar cell | FIL | Accepted | 1099 | 445 / 130 | Photons, electrons, holes and built-in field |
| 12 | Renewables · wind | MIX | Reference | 1109 | 430 / 119 | Cubic model under fixed assumptions and shaft energy |
| 13 | Instrumentation · measurement | EN | Accepted | 1544 | 373 / 191 | Numerical value and corresponding unit |
| 14 | Instrumentation · voltmeter | FIL | Reference | 1133 | 406 / 118 | Potential difference and joules per coulomb |
| 15 | Instrumentation · ammeter | MIX | Reference | 1017 | 375 / 116 | One ampere equals one coulomb per second |

## Resource boundary

The account dashboard showed **Workers Free** and **0/10,000 Neurons** before testing. Wrangler matched the dashboard account. The loopback-only, authenticated QA wrapper imported the unmodified PR Worker and used its real remote AI binding, consent, restricted gate, cooldown, timeout and local SQLite quota ledger. One fixed test identity used three preassigned language sessions of five questions each. The isolated evaluator configuration capped daily, monthly and test identity admissions at 15. The production network-identity limit remains 10 and was not exercised. No production credential, production setting, deployment or subscription changed. No retries or replacement requests were made. The local server was stopped and temporary evaluator credentials removed.

The ledger reconciled 15 admissions with 15 measured responses. The test used 6,319 input and 2,449 output tokens. Rejected drafts accounted for 4,283 input and 1,797 output tokens. At the [published model rates](https://developers.cloudflare.com/workers-ai/platform/pricing/) of 18,182 and 27,273 Neurons per million input and output tokens respectively, the estimate is **181.68 Neurons** or 1.82% of the daily allowance. The incremental charge on Free was $0. All 15 authorized calls are used.

Cloudflare's model chart rose from 37.73 to 116.95 and then **181.68 Neurons** for the hour containing the trial, matching the token estimate to two decimals. The daily banner still showed zero. This leaves an estimated 9,818.32 Neurons for the UTC day assuming no other account use. Recheck before budgeting additional calls.

## Recommendation

Before any further live evaluation, align the prompt with the verifier's exact clause and source limits, test output structure offline and add language-matched cases with identical topics and intents. Keep the citation, polarity and safety checks. Ask qualified bilingual electrical engineering reviewers to assess teaching quality and terminology. Production stays Hybrid, and ordinary branch previews stay reference-only.
