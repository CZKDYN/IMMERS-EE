# Provider decision and restricted configuration

Production and branch previews use `wrangler.jsonc` in Reference Mode. This phase made zero external inference calls and created no provider resources or billing commitments. None of the candidates has been cleared for public inference. The comparison below uses vendor documentation, not student performance data.

## Provider comparison

| Option | Educational fit and integration | Privacy, latency and cost considerations |
| --- | --- | --- |
| [Cloudflare Workers AI](https://developers.cloudflare.com/workers-ai/models/gpt-oss-20b/) | First candidate for a restricted trial. The existing binding supports GPT-OSS-20B, a reasoning model. Test JSON compliance, abstention and technical vocabulary before authorizing it. | One existing server adapter. Model documentation lists zero data retention. [Pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/) lists a shared free allocation of 10,000 Neurons per day. Account usage and remaining capacity were not checked. |
| [OpenAI API](https://developers.openai.com/api/docs/guides/structured-outputs) | Structured Outputs supports a schema for supported models. It does not establish physical correctness. Would need an audited adapter, refusal handling and server credentials. | Additional service boundary, network latency and [independent API billing](https://help.openai.com/en/articles/9039756-managing-billing-for-chatgpt-and-the-api-platform). A ChatGPT plan provides no assumed API budget. |
| [Gemini API](https://ai.google.dev/gemini-api/docs/pricing) | Candidate for a multilingual comparison if the data handling terms and project permissions are acceptable. Requires an adapter and a separate server credential. | Free access and quotas vary by model and project. Free-tier data use for product improvement is a privacy consideration. No learner data was sent. |
| [Groq hosted open models](https://console.groq.com/docs/models) | A compatible open model would need identical source, abstention and JSON checks. | External credential and [rate limits](https://console.groq.com/docs/rate-limits). Benchmark end-to-end latency and review [data handling](https://console.groq.com/docs/your-data) before selection. |
| [Ollama local inference](https://docs.ollama.com/capabilities/structured-outputs) | Local schema-constrained testing is a possible development alternative. A local server and suitably licensed weights are required. | Local compute, memory and cold start depend on hardware. No local server was found on the default port. Do not expose a loopback service publicly. |

The Cloudflare model page lists $0.20 per million input tokens and $0.30 per million output tokens. At those rates an illustrative 1,000 input and 300 output tokens have a list-price equivalent of $0.00029. This example is neither a measured request nor a guarantee about a free account. Token count cannot be inferred exactly from UTF-8 bytes. No paid overage or secondary provider is configured.

## How to reproduce without credentials

Run `npm run test:ai` and the [paired evaluation](EVALUATION.md). The in-process fixture supplies synthetic answers and tests the same validation code used in the Worker. It does not simulate model intelligence or network latency. There is no public mock endpoint. The browser fixture restricts its target to localhost.

## Server configuration for a future approved trial

1. Keep the release configuration unchanged. Use a distinct non-production sandbox only after confirming authorization, the free account’s remaining capacity and service eligibility. The existing `wrangler.ai-beta.example.jsonc` illustrates the binding names. Its legacy local mode is for evidence selection. A remote AI binding can consume resources even from local Wrangler.
2. The existing provider contract in [provider.ts](../../worker/tutor/provider.ts) accepts system and user messages, a maximum output token count, and an abort signal. Return a JSON value or JSON string in `value` and optional nonnegative token counts in `usage`. The only installed network adapter uses the Worker AI binding `AI`. An alternate adapter must honor the deadline, disable tools and hidden retries, minimize its payload, report usage and update consent text. Do not accept a provider URL, credential or model from a browser.
3. Bind the SQLite Durable Object `TutorQuota` as `AI_TUTOR_QUOTA`. Set independent random server secrets `AI_TUTOR_IDENTITY_KEY` and `AI_TUTOR_ADMIN_TOKEN` of at least 32 characters each. Use only Worker secret storage or untracked local development secrets. Avoid repository files, logs and client-side environment variables.
4. Set `AI_TUTOR_MODE=experimental` in the sandbox. Loopback requires an independent `AI_TUTOR_BETA_TOKEN` of at least 32 characters or a valid invite. For hosted evaluation use the `AI_TUTOR_BETA_INVITES` secret containing a JSON object mapping each invite’s lowercase SHA-256 digest to its UTC expiry in milliseconds. Generate a separate 32-byte random code as 64 lowercase hex characters for each evaluator. Hash the hex string. Maximum 50 entries, 5,000 characters, 72 hours. Remove the digest to revoke access. The shared loopback token cannot authorize a hosted request.
5. `generative` uses the same restricted pipeline and additionally requires `AI_TUTOR_ACTIVATION=owner-approved-restricted-generation`. It still requires consent and an individual code on hosted sites. Neither mode is enabled here. Do not use the legacy public flag. The legacy beta/local evaluator remains an evidence-selection path.
6. Check `/api/ai/settings`. A configured generation flag is a capability, not a grant of access. A test without consent, an invalid invite, or an exhausted quota must never call inference. In the sandbox, enter the evaluator code in response preferences and opt in for a permitted request. Check aggregate counters at the authenticated usage route, never with a browser-shipped admin token. Return to reference mode, remove credentials and verify `{"mode":"reference","generation":false}` to end a trial.

## Limits and data

| Setting | Default | Limits |
| --- | ---: | --- |
| AI_TUTOR_DAILY | 25 | 60 admissions per UTC day |
| AI_TUTOR_MONTHLY | 500 | 1,500 per UTC month |
| AI_TUTOR_SESSION | 5 | 12 per day |
| AI_TUTOR_ANONYMOUS | 10 | 20 per daily identity |
| AI_TUTOR_COOLDOWN_MS | 4,000 | 1,000–60,000 |
| AI_TUTOR_MAX_TOKENS | 384 | 100–640 |
| AI_TUTOR_MAX_PASSAGES | 4 | 1–5, including alternatives |
| AI_TUTOR_TIMEOUT_MS | 12,000 | 250–12,000 |

Malformed or zero budgets disable generation. Reservations happen before the single provider attempt. Failures still consume an admission. The browser suppresses concurrent submissions, and the atomic cooldown rejects repeated inference from an identity. No automatic provider retries. Cancellation bounds the caller’s wait but cannot refund execution already started. Usage summaries count reservations, input bytes, maximum output and measured tokens when returned. They do not estimate remaining account-wide Neurons. The Worker stores rotating keyed identity/session counters and aggregate periods, not question text. Requests are capped at 8,192 bytes, questions at 600 characters, optional history at two questions of 300 characters each, and the serialized inference envelope at 6,800 bytes.

The new path sends only resolved educational intent, style, language, a follow-up flag, approved evidence and wording constraints. No student message, history text, invite, address or session identifier is included in that model payload. Only the static corpus index is reused across students. Responses are no-store, transcripts remain browser-local and private intake is excluded. A client connection failure retains the draft for retry. Provider failure after the Worker receives a request returns a deterministic response.
