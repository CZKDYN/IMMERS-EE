# ImmersEE AI Tutor architecture

The tutor uses a lazy React route at `/ai-tutor`, the embedded learning sidebar and a narrowly routed Workers API under `/api/ai/*`. The production Worker provides reference-based answers and deterministic calculations. The inference and quota bindings belong only to a separately authorized evaluator configuration.

## Answer flow

1. The Worker validates the request, origin, lesson ID, equipment asset, component ID, numerical inputs and optional recent questions. An equipment asset and its component ID together identify the published part. Older lesson links that omit the asset can resolve an ID when it is unique in the lesson.
2. The approved corpus is searched with weighted term and adjacent-term matching. Passage headings, source titles and rarer terms get more weight. Verified component IDs and allowed simulation state add context. English, Filipino and Taglish aliases normalize common technical phrases. Closely ranked passages from the same lesson can provide complementary evidence when they share query terms. Excerpts are deduplicated and split into chunks of at most 900 characters.
3. The deterministic answer layer selects the published description of a selected part, a relevant curriculum excerpt or laboratory theory. It brings the supporting sentences forward for known intents such as induction motor slip and core lamination. The source card retains the complete passage. Material and comparison questions require supporting evidence.
4. The optional evaluator can confirm the server's one or two planned evidence IDs or abstain. Only strong matches can reserve quota, after checking deploy configuration, consent and evaluator access. The server rejects free-text output and any citation that differs from its planned sources, even if that citation appeared among the supplied excerpts.
5. The Worker renders reviewed sentences and citations itself. Maintained Filipino and Taglish translations are tied to the exact English source. When a maintained translation is unavailable, the app labels the original source language. Retrieval relevance and the curriculum's technical accuracy still require evaluation.
6. Explicit readings use validated lesson or lab state and the shared curriculum calculations. A generic request can display the activity's summary reading. Unmapped quantities receive a limitation. Formula cards reuse the Formula Explorer functions and bounds. These deterministic calculations, reference mode and formative practice do not call the provider.
7. The answer text comes before supporting source cards. Keyboard-accessible inline citation numbers open the matching card. Publisher links come from the course bibliography. Maintained translations use only text linked to the exact approved source, with a source-language notice when coverage is incomplete.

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

The embedded and standalone interfaces share request handling, response rendering, consent, invitation handling and cancellation. Only a submitted question makes a POST. The embedded Tutor reads the committed workspace at submission, including the displayed part, pose, numeric controls and any registered lab step. Sectioned parts retain distinct published IDs and descriptions. The same snapshot is reused on retry. The Worker reconstructs labels and descriptions against the public corpus and derives supported synthetic readings from the activities’ shared formulas. Lab drafts, quiz responses and answer keys stay outside the request.

The original standalone conversation key is preserved. Embedded histories are namespaced by lesson or lab and retain up to eight threads per module, with ten turns per thread. Each new answer keeps its submitted context and marks it separately from the current selection. Optional history contains up to two questions with matching context in the selected thread. Clear history affects the open module. Existing saved answers keep their original text and available context. Inference still requires authorization and explicit consent.

## Phase 7.3 academic workspace

The viewer and the lesson own their existing state and remain mounted while the Tutor resizes, changes tabs or closes. The Sources tab reads the selected conversation turn, with a citation button opening the exact indexed excerpt. Publisher bibliography entries have a separate disclosure. The normal and expanded desktop widths share the existing viewer resize observers. The mobile drawer follows the visual viewport so the composer can stay above an onscreen keyboard.

Reference synthesis starts with the same validated submission snapshot and deterministic answer plan. Reviewed evidence pairings can add operating principles or formula relationships. Detailed mode can also use a distinct closely matching source within the same lesson. The Worker renders approved sentences with adjacent citations and uses exact-source translations where maintained. The evaluator continues to confirm planned IDs or abstain. Multi-passage summaries and numeric calculations do not call it.

Conversation follow-ups use prior questions only when the learner enables that option. The browser sends context only for matching lesson, asset, component, visualization, laboratory step and simulation values. Unsupported comparisons or quantities receive a limitation.
