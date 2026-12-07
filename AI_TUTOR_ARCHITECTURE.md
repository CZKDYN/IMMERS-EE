# ImmersEE AI Tutor architecture

The tutor adds a lazy React route at `/ai-tutor` and a narrowly routed Workers API under `/api/ai/*`. The Phase 6 React routes, static assets, Three.js viewers and browser-local progress remain in the existing application. The production Worker configuration enables reference search. The inference and quota bindings belong only to a separately authorized evaluator configuration.

## Answer flow

1. The Worker validates the request, origin, lesson ID, component ID, numerical inputs and optional recent questions.
2. The approved corpus is searched with weighted term and adjacent-term matching. Passage headings, source titles and rarer terms get more weight. Verified component IDs and allowed simulation state add context. English, Filipino and Taglish aliases normalize common technical phrases. Closely ranked passages from the same lesson can provide complementary evidence when they share query terms. Excerpts are deduplicated and split into chunks of at most 900 characters.
3. Calculation requests use the same functions and bounds as the existing Formula Explorer. Practice uses original, ungraded prompts derived from approved excerpts. The user attempts each prompt before revealing reference feedback.
4. When a provider, quota store, server-side secrets, deployment mode and per-question consent are present, the strongest topical matches can reserve quota and send up to four passages by default. Activity instructions and objectives can appear in reference search and are excluded from answer candidates. The model may select up to two supplied IDs or abstain. Free-form text, extra fields, unknown IDs and repeated IDs are rejected.
5. The Worker assembles the selected full excerpts itself and links each paragraph to its source. Maintained Filipino and Taglish translations are available for selected excerpts, bound to an exact match of the English source. Where a translation is missing or stale, the app labels the original source-language content. This constrains technical wording while leaving relevance and source accuracy subject to review.
6. With assisted selection disabled, unavailable, weakly supported, rejected or explicitly declined, the response shows original ImmersEE reference excerpts and the appropriate fallback reason. Missing evidence yields an insufficient-references result. Related resource URLs come from approved application routes.

## Provider and storage selection

| Option | Decision |
| --- | --- |
| Worker-side lexical search | Selected for the 743-passage curriculum. No indexing service or student-facing downloads are required. It has limited paraphrase recall across languages. |
| Workers AI | Optional adapter for the existing platform. Uses `@cf/openai/gpt-oss-20b`, a model Cloudflare lists as hosted with zero data retention. This model is distributed under Apache 2.0. The deployed account entitlement and actual structured response still need verification during an authorized beta. [Model](https://developers.cloudflare.com/workers-ai/models/gpt-oss-20b/) · [License](https://github.com/openai/gpt-oss/blob/main/LICENSE) |
| Workers AI Search | Could add semantic retrieval and OCR. Its Free plan lists 1,000 monthly semantic queries and 1,000 monthly text queries; ingestion and file limits also apply. Deferred to keep this prototype independent of a managed index. [Limits and pricing](https://developers.cloudflare.com/ai-search/platform/limits-pricing/) |
| R2 | Could store private, rights-cleared originals. Standard free usage includes 10 GB-month, with separate operation limits. The local library is sufficient for Phase 7. [R2 pricing](https://developers.cloudflare.com/r2/pricing/) |
| D1 | Could store authorization and version records. Free usage lists 5 million reads and 100,000 writes per day and 5 GB total storage. Local records and a SQLite Durable Object cover the current requirements. [D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/) |
| Vectorize | Could add embedding retrieval. Free usage lists 30 million queried dimensions a month and 5 million stored dimensions. Embeddings have separate model and usage considerations. [Vectorize pricing](https://developers.cloudflare.com/vectorize/platform/pricing/) |
| OpenAI API | A possible future provider behind the same interface. Hosted use has separate authentication, pricing, processing terms and quota. Phase 7 uses the Cloudflare-hosted open-weight model through its own binding. [API pricing](https://developers.openai.com/api/docs/pricing) |
| Ollama | A possible local adapter behind the same interface. Hardware, runtime and chosen model license affect suitability. No local model was installed or benchmarked for Phase 7. [Ollama FAQ](https://docs.ollama.com/faq) |

The quota store uses one SQLite Durable Object to make admission atomic across sessions and Worker instances. It is only configured in the optional example. The checked-in deployment needs no AI, database, storage bucket or vector-service provisioning. [SQLite Durable Objects](https://developers.cloudflare.com/durable-objects/)

[Setup](AI_SETUP_GUIDE.md) · [Security](AI_SECURITY.md) · [Reference library](AI_REFERENCE_LIBRARY.md) · [Usage and cost](AI_USAGE_AND_COST.md) · [Evaluation](AI_EVALUATION_REPORT.md)

## Learning workspace integration

The lesson and laboratory shells own a small external context store. Activity controls, the shared Blender viewer, formula explorers and the guided lab publish read-only context to the embedded Tutor. Only the sidebar subscribes. Opening, collapsing, widening or closing the Tutor leaves the lesson and its renderer mounted. The renderer’s existing resize observer recalculates its projection and labels. CSS container queries adapt the narrower content column.

The embedded and standalone interfaces share request handling, response rendering, consent, invitation handling and cancellation. Only a submitted question makes a POST. Requests use published lesson and component IDs, numeric controls, an allowed model pose and an optional registered lab ID and step. The Worker reconstructs context against its registry and derives supported synthetic readings from the same formulas used by the activities. Formula assistance submits an explicitly selected deterministic calculation. Lab student drafts, quiz responses and answer keys stay outside the request.

The original standalone conversation key is preserved. Embedded histories are namespaced by lesson or lab and retain up to eight threads per module, with ten turns per thread. Clear history affects the open module. Only questions from the selected thread can be sent as optional history, and the provider still requires authorization and explicit consent.
