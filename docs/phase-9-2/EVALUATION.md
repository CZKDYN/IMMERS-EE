# Phase 9.2 · Restricted Tutor evaluation

12 December 2026 · 13:20–13:21 Singapore time · [Tested release dc79ff6](https://github.com/CZKDYN/IMMERS-EE/commit/dc79ff6e2838639774b1df4a09675b7dd2f3398b)

**Keep public generation disabled.** Ten eligible prompts returned grounded AI-assisted responses. A separate fallback case exposed an incomplete definition in lab context. This is an engineering sample of a constrained composer. It cannot establish educational benefit, multilingual fluency or accuracy on unrestricted questions.

## Test boundary

A local Wrangler instance served the released app and Worker on 127.0.0.1. Only the Workers AI binding was remote. The quota database and static assets stayed local. The server used experimental mode, an extra local access check, independent temporary keys, evaluator code, explicit consent, a ten-admission daily and monthly ceiling and no retries. The model was [@cf/openai/gpt-oss-20b](https://developers.cloudflare.com/workers-ai/models/gpt-oss-20b/). The wrapper checked the approved model, one invocation per authorized request, 6,800-byte message limit, 384-token output cap and approved payload shape before forwarding. The response passed through the existing Worker validator unchanged.

The account owner's Workers Free confirmation was used. The current Wrangler OAuth session could verify the model catalog and analytics. It received HTTP 403 for subscriptions, so the plan was not independently confirmed through billing. No upgrade, paid resource or credit purchase was requested. Production returned reference mode with generation false before, during and after testing. No deployment took place. The test server was stopped, the listener checked and the disposable secret file removed.

## Live results

Two cases used the actual Tutor in Chromium with synthetic student data. Eight additional requests went through the same restricted HTTP endpoint with explicit lesson or lab snapshots. Each generated answer used two inline citations. All 20 occurrences across 18 distinct passages matched the expected indexes, source metadata, section and exact published text. Review of the individual sentences found no contradictions with the cited conditions. The selected component and lesson IDs matched. The model could choose only among approved phrases. Nine answers matched the first-choice offline fixture verbatim.

| Context | Response check | Request ms |
|---|---|---:|
| DC motor cutaway, desktop | The selected split ring exchanges connections and reverses loop current every half-turn. | 1,693 |
| Induction motor lab, mobile | Relative motion induces rotor currents. The rotor turns slower than the field in the positive-slip example. | 1,678 |
| Induction rotor, exploded | The rotor core carries the cage. Bars and end rings form the current path. | 1,731 |
| Transformer core, cutaway | Alternating flux passes through three limbs with input and output windings. | 1,258 |
| Transmission at 2 pu | At fixed sending power and unity power factor, higher voltage lowers current and resistive loss. | 1,386 |
| Protective relay | Sensing and recognition lead to a signal requesting a response. | 1,734 |
| Oscilloscope lab, Collect | For a periodic signal, doubling frequency halves period. | 1,317 |
| Wind power, Filipino | Cube relationship retained with fixed air density, area and efficiency. Some technical phrasing is literal. | 1,967 |
| Wind power, Taglish | Same cube relationship and assumptions. | 1,777 |
| Solar cell | The built-in field helps separate the carriers at the junction. | 1,282 |

### Student controls and guidance

- At 1440 px the student accepted a proposed commutator isolation, then highlighted the part, opened exploded and cutaway views, focused it and reset the camera. Viewer commands initiated no inference. The submitted question used the selected cutaway commutator. The answer cited both the exact asset entry and the DC motor principle.
- At 390 px in the motor lab, Guide Me identified Explore, returned the 1,470 rpm starting point and suggested varying one control. Changing slip from 2% to 8% at 50 Hz yielded 1,380 rpm while synchronous speed stayed 1,500 rpm. The prediction remained private. The follow-up about why slip is needed used live inference. Guidance and readings used the existing deterministic paths. The simulation engine owns the measurements.
- The transmission comparison returned 0.15 pu loss at 2 pu versus 0.6 pu at 1 pu. No provider call was needed. Mobile coverage is emulated, with software WebGL. Physical devices and independent instructor review are outstanding.

## Fallback finding

**Incomplete slip definition in a laboratory.** With the speed lab at Explore, 50 Hz and 8% slip, “Ano ang slip sa induction motor?” in Taglish fell back to the operating principle. It described positive slip but omitted the normalized difference, s = (nₛ − nᵣ) / nₛ. The cited passage matched the text. The response was incomplete for the question.

A separate nine-case offline comparison varied the language and context. English returned the definition in all three contexts. Filipino and Taglish returned the definition on the lesson alone but selected the general lesson passage in the lab, both with and without a selected stator. These four misses occurred before inference. The lab guard in hybrid search skips the specific slip glossary promotion. A targeted follow-up should resolve exact definition requests to the glossary while keeping lab-step, selected-component, reading and assessment protections intact. Retest all nine cases before expanding access.

The second fallback, “What does an inverter do?”, used the approved inverter station passage and correctly described DC to ideal alternating output. Both fallbacks were recorded separately from the ten model calls.

## Access, latency and usage

- All 51 automated Tutor tests passed. In the restricted session, 14 additional control, fallback and deterministic requests made zero provider calls. Missing consent, invalid or absent code, a private reference request, active assessment, cooldown, session ceiling and the global ceiling were checked. Missing harness access returned 403 and unauthenticated usage returned 401.
- Ten admissions, ten measured calls, 4,531 input and 1,660 output tokens. No retries, timeouts or rejected generated responses. Median request time was 1,685.5 ms, median AI binding time 1,638.5 ms and median Cloudflare inference time 1,323.5 ms. The nearest-rank request p95 was 1,967 ms, also the maximum. Browser request timings include UI submission and response parsing.
- Cloudflare analytics matched each request by both token counts and timestamp within three seconds, with a sample interval of one. The UTC-day totals went from 10 calls and 130.0181 Neurons to 20 calls and 257.6725 Neurons through 05:23:21 UTC. The ten new events totaled **127.6544 Neurons**, about 1.28% of the [10,000-Neuron daily allocation](https://developers.cloudflare.com/workers-ai/platform/pricing/). The usage stayed within the free allowance.
- [Answer and evidence review](ANSWERS.md) · [Per-request measurements](metrics.json) · [Desktop equipment](live-equipment-1440.png) · [Mobile guidance and measurements](live-readings-390.png) · [Mobile AI follow-up](live-lab-390.png)

## Repeating the evaluation

Use a separate loopback sandbox and fresh temporary credentials following the [restricted configuration](https://github.com/CZKDYN/IMMERS-EE/blob/dc79ff6e2838639774b1df4a09675b7dd2f3398b/docs/phase-9-0/PROVIDERS.md). Check plan authorization and current shared daily usage first. Run an offline rehearsal with synthetic data, then allow only the explicitly approved live requests. Preserve the cooldown, five-per-session and ten-global caps. Do not share live credentials or publish the test wrapper. Reconcile usage after analytics catches up, stop the local server and verify production settings again.
