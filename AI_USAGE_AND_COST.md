# Tutor usage and cost

[Phase 9.0 provider and budget guide](docs/phase-9-0/PROVIDERS.md) covers the new restricted modes. The following limits describe the legacy selector. The new path permits up to three verified statements and defaults to four retrieved sources including alternatives.

[Phase 9.4 automatic hybrid Tutor](docs/phase-9-4/AUTOMATIC.md) uses Workers Free only, with 25 daily and 500 monthly attempts shared across production. Selection runs automatically when a supported question has multiple approved answers. Students can choose reference-only answers. Reference search, formula cards and formative practice use the existing Worker and local browser. The example Worker uses Cloudflare Workers AI `@cf/openai/gpt-oss-20b`, with no paid fallback. Cloudflare currently lists 10,000 free Neurons per day account-wide and $0.011 per 1,000 Neurons beyond the free allocation on Workers Paid. The listed gpt-oss-20b equivalents are 18,182 Neurons per million input tokens and 27,273 per million output tokens ($0.20 and $0.30 respectively). Account entitlements and usage from other Workers still need owner verification. [Cloudflare pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/)

| Server limit | Default | Maximum |
| --- | ---: | ---: |
| Question | 600 characters | 600 |
| Recent questions | 2 × 300 characters, scoped follow-ups | 2 × 300 |
| Retrieved passages | 4 | 5 |
| Total request body | 8,192 bytes | 8,192 |
| Inference envelope | 6,800 UTF-8 bytes | 6,800 |
| Inference output tokens | 384 | 640 |
| Selected answer excerpts | up to 2 | 2 |
| Requests per session per UTC day | 5 | 12 |
| Requests per anonymous identity per UTC day | 10 | 20 |
| Global UTC day | 25 | 60 |
| Global UTC month | 500 | 1,500 |
| Time between requests per identity | 4 seconds | 60 seconds |
| Inference timeout | 12 seconds | 12 seconds |

The cap is atomic and reserves each call before inference, including failed or canceled attempts. Provider timeouts, errors or rejected selections can return a reference answer while the client connection is open. A client connection failure is reported separately and can require a retry. Reservation reasons and outage reasons are listed in the [fallback table](AI_SETUP_GUIDE.md#runtime-fallback-to-reference-mode). If a provider reports token usage, the Worker records it against the reservation’s day and month. The administrator summary shows admitted requests, reserved input bytes, output token ceilings, reported input/output tokens and measured-call count. Reconcile that view with the Cloudflare dashboard for billed token usage. AI messages and prompts are never cached across users.

For budgeting, an example with 2,000 input tokens and 400 output tokens uses about 47 Neurons or $0.00052 at the posted rates before free allocation. Twenty-five such calls are about 1,182 Neurons/day. Five hundred such calls are about $0.26 at list price before free allocation. At a planning assumption of 6,800 input tokens and 640 output tokens, the default 25-call cap projects about 3,527 Neurons/day and $0.78/month at 500 requests, before free allocation. Cloudflare measures actual model usage, including reasoning where applicable. These are capacity estimates. Cloudflare Workers requests and optional Durable Object storage have their own plan limits. No invoice or live billable activity was measured.

[Workers limits](https://developers.cloudflare.com/workers/platform/limits/) · [Durable Object pricing](https://developers.cloudflare.com/durable-objects/platform/pricing/)

## Restricted beta plan check before Wrangler authorization

On December 7, 2026 the ImmersEE account dashboard showed **Workers Free** as current. The selected `gpt-oss-20b` model is listed at $0.20/M input and $0.30/M output tokens before the free allowance. Cloudflare lists **10,000 free Neurons per account per UTC day** and a default ceiling of **300 text-generation requests per minute** for eligible models. The Workers Free dashboard also lists 100,000 requests per day and 10 ms of CPU per invocation. The isolation test uses local SQLite and only the AI binding may reach Cloudflare during a live run. [Workers AI pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/) · [Workers AI limits](https://developers.cloudflare.com/workers-ai/platform/limits/) · [Workers limits](https://developers.cloudflare.com/workers/platform/limits/)

The QA entrypoint requires ten-call daily and monthly limits. At 2,000 input and 400 output tokens per call, ten calls project about **473 Neurons** or **$0.0052** at list price before the free allocation. At a conservative planning assumption of 6,800 input tokens and 640 output tokens per call, the equivalent is about **1,411 Neurons** or **$0.0155** before the free allocation. The input byte limit is separate from provider token accounting. Check the current UTC-day balance before any run, and reconcile provider-reported token totals against the dashboard, including other account usage.

The offline check reserved one simulated attempt and recorded zero provider tokens. This beta checkpoint sent **zero real inference requests**, so actual latency and provider usage are unmeasured. Wrangler authorization is required before sending model requests. Billing changes, credits, and production activation were outside this checkpoint.

## Measured restricted beta usage

**December 7, 2026** · Wrangler verified the ImmersEE account. The isolated beta Worker recorded usage for all ten live calls to `@cf/openai/gpt-oss-20b`, including the three whose generated output was withheld in favor of reference search.

| Measure | Observed |
| --- | ---: |
| Inference admissions and provider usage records | 10 |
| Provider-reported input tokens | 4,435 |
| Provider-reported output tokens | 2,172 |
| Estimated Neurons from reported tokens | 139.87 |
| Estimated list price before the Free allowance | USD 0.00154 |
| Admissions on the extra request | 0 |

The Neuron estimate is about **1.4%** of the 10,000-Neuron daily Free allowance. It uses Cloudflare’s listed model conversions of 18,182 Neurons/M input tokens and 27,273 Neurons/M output tokens. The dollar figure is the list-price equivalent for this test alone. The account used Workers Free, with no billing change or credit purchase. The admin quota counters confirmed that the extra request returned reference search without another model call. [Cloudflare pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/)

## Grounding retest usage

December 7, 2026. The refinement held the model constant and asked it for evidence IDs using a 384-token default output cap. The hosted model was available on the verified ImmersEE Workers Free account. An alternate model would need a measured educational or performance advantage against this baseline before adoption.

| Measure | Original beta | Grounding retest |
| --- | ---: | ---: |
| Inference admissions | 10 | 11 |
| Provider usage records | 10 | 10 |
| Reported input tokens | 4,435 | 4,555 |
| Reported output tokens | 2,172 | 447 |
| Estimated Neurons from available usage records | 139.87 | 95.01 |
| List-price equivalent before Free allowance | USD 0.00154 | USD 0.00105 |

The retest included an additional instruction-handling control. One timed-out request had no reported token counts or measured binding duration. Its usage is excluded from the estimate. The ten measured retest calls averaged 44.7 reported output tokens versus 217.2 in the ten original records, a useful indicator for the shorter response format. The twelfth request returned reference search with zero additional admissions. The production configuration continues to disable inference. [Cloudflare pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/)

## Phase 7.3 operating cost

Curated and multi-passage reference answers use the existing Worker and make zero provider calls. Numeric examples use the shared deterministic calculations. The restricted evaluator remains optional and unchanged. This implementation retains fixture-only provider testing, the existing per-session, identity, cooldown, daily and monthly ceilings, and the free-first activation procedure. The published allowance is account-wide. Account eligibility and available capacity require a dashboard check before a separately authorized live run. [Cloudflare pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/) · [GPT-OSS-20B model](https://developers.cloudflare.com/workers-ai/models/gpt-oss-20b/)
