# Tutor usage and cost

The checked-in configuration has **zero inference calls**. Reference search, formula cards and formative practice use the existing Worker and local browser. The example Worker uses Cloudflare Workers AI `@cf/openai/gpt-oss-20b`, with no paid fallback. Cloudflare currently lists 10,000 free Neurons per day account-wide and $0.011 per 1,000 Neurons beyond the free allocation on Workers Paid. The listed gpt-oss-20b equivalents are 18,182 Neurons per million input tokens and 27,273 per million output tokens ($0.20 and $0.30 respectively). Account entitlements and usage from other Workers still need owner verification. [Cloudflare pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/)

| Server limit | Default | Maximum |
| --- | ---: | ---: |
| Question | 600 characters | 600 |
| Recent questions | 2 × 300 characters, opt-in | 2 × 300 |
| Retrieved passages | 4 | 5 |
| Total request body | 8,192 bytes | 8,192 |
| Inference envelope | 6,800 UTF-8 bytes | 6,800 |
| Output tokens | 640 | 900 |
| Accepted response | 2,300 characters including citation markers | 2,300 |
| Requests per session per UTC day | 5 | 12 |
| Requests per anonymous identity per UTC day | 10 | 20 |
| Global UTC day | 25 | 60 |
| Global UTC month | 500 | 1,500 |
| Time between requests per identity | 4 seconds | 60 seconds |
| Inference timeout | 12 seconds | 12 seconds |

The cap is atomic and reserves each call before inference, including failed or canceled attempts. If a provider reports token usage, the Worker records it against the reservation’s day and month. The administrator summary shows admitted requests, reserved input bytes, output token ceilings, reported input/output tokens and measured-call count. Reconcile that view with the Cloudflare dashboard for billed token usage. AI messages and prompts are never cached across users.

For budgeting, an example with 2,000 input tokens and 400 output tokens uses about 47 Neurons or $0.00052 at the posted rates before free allocation. Twenty-five such calls are about 1,182 Neurons/day. Five hundred such calls are about $0.26 at list price before free allocation. At a planning assumption of 6,800 input tokens and 640 output tokens, the default 25-call cap projects about 3,527 Neurons/day and $0.78/month at 500 requests, before free allocation. Cloudflare measures actual model usage, including reasoning where applicable. These are capacity estimates. Cloudflare Workers requests and optional Durable Object storage have their own plan limits. No invoice or live billable activity was measured.

[Workers limits](https://developers.cloudflare.com/workers/platform/limits/) · [Durable Object pricing](https://developers.cloudflare.com/durable-objects/platform/pricing/)
