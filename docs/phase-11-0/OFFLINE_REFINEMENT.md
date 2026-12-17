# Phase 11.0 · Restricted answer acceptance

18 December 2026 · [PR #32](https://github.com/CZKDYN/IMMERS-EE/pull/32) · baseline `24a37c0` · code under test `625bb30`

**Keep the writer restricted.** This follow-up made no new inference requests. The [earlier live result](LIVE_EVALUATION.md) remains five accepted drafts out of fifteen. The revised prompt has only been exercised offline. Production Hybrid and normal preview settings are unchanged.

## What changed

The writer used to receive alternatives alongside the primary facts and an example with only one source. The model often merged the alternatives and returned too many or too few source IDs. The prompt now supplies one ordered set of facts and a matching JSON outline with the source array for each paragraph. Where a second passage is required, the outline explicitly includes it. Small wording hints come from authored phrase variants and bounded Filipino or Taglish alternatives. A two-sentence illustration stays one unit.

The verifier still checks complete claims against the topic's locked evidence. It can now recognize a condition moved before a supported predicate, approved changes such as “Kapag” to “Kung”, and localized punctuation variants. It restores a sentence break only after finding one unambiguous match. It preserves unit case and reconstructs markers from verified passages. It never guesses a source for an uncited fact.

A two-paragraph localized explanation may also contain a third fact when its existing outline supplies two complementary details from the same locked passage. Each needs its own proof and matching ID. The prompt requests only two facts for that style. The verifier retains the two-paragraph cap, the single-fact beginner limit, a maximum of two facts per paragraph and the requirement for distinct passages when applicable. It rejects an entire response on an unsupported clause, missing or extra sources, a duplicate or a changed quantity, condition or polarity.

## Historical draft replay

The local trial recorded enough text, field and source metadata to reconstruct **13 of the 15** provider drafts. Case 1 had no retained paragraph text. Case 6 had extra fields and no usable source arrays. Reconstructing those responses would require guessing, so both were excluded from both scores. This is a development replay on known failures, not an unbiased estimate of future acceptance.

| Language | Reconstructable | Previous verifier | Revised verifier |
| --- | ---: | ---: | ---: |
| English | 4 | 4 | 4 |
| Filipino | 5 | 1 | 3 |
| Taglish | 4 | 0 | 2 |
| Total | 13 | 5 (38.5%) | 9 (69.2%) |

- Cases 2 and 5 combined independently supported Filipino details. Cases 3 and 12 joined Taglish sentences at a comma. The four recovered explanations retained the intended conditions and sources on inspection.
- Cases 8, 9, 14 and 15 remained reference answers. Their source counts or clause boundaries did not establish a valid proof. No previously accepted replay regressed.
- Each of the 13 drafts had two paragraphs. Changing one paragraph at a time by adding negation, appending a new voltage, replacing the source with an unknown ID or removing the source gave 104 altered drafts. Both verifiers rejected all 104. The replay checked each displayed excerpt and inline reference against the corpus. The private diagnostic records remain local.

## Regression evidence

- `npm run test:ai` passed 72/72. This includes a matched matrix of 40 lessons × 3 languages × 2 turn types. All 240 cooperative fixture responses passed the source and formatting checks. The fixture applied at least one phrase edit in 80 English, 31 Filipino and 33 Taglish answers. These are protocol tests, not measures of spontaneous model creativity.
- `node tests/ai/phase11-evaluation.mjs` passed 135 development cases in each condition. The separate `--include-held` run returned **exit 1**. It scored 148/150 in each of the four conditions and 13/15 held. The same Filipino lexical checks at indices 46 and 70 still flag power quality and protection coordination. Neither the dataset nor scoring was changed.
- The full cooperative mock accepted 125/125 drafts, compared with 123/125 previously. Of the accepted answers, 123 passed the complete scoring rubric. All 125 contradictory drafts were rejected. All 125 simulated outages fell back. Citation checks and numerical tolerances had zero new failures.
- Build, both TypeScript projects, lint, 782-passage corpus validation and Wrangler dry run passed. Six Playwright scripts passed against local builds with reference and disabled Workers or intercepted Tutor requests. The scripts were `phase11-tutor`, `automatic-tutor`, `rag-browser`, `tutor-workspace`, `ai-browser` and `tutor-context` under `tests/*-flow.mjs`. The new 390 and 1440 px checks cover Filipino answers, Taglish follow-ups and opening their sources. These runs used emulated viewports.

## Remaining risks

The provider may still ignore the requested schema, copy the supplied facts or use valid wording outside the verifier's vocabulary. The revised prompt needs a separate authorized live trial before any claim about actual provider acceptance. The existing allowance of 15 trial calls is exhausted. Instructor, bilingual and physical-device reviews remain open. No production release is recommended. For isolated rollback remove the composition flag or restore the previous verifier and prompt together. Preserve quotas and production Hybrid.
