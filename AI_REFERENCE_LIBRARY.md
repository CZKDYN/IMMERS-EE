# Tutor reference library

## Public curriculum corpus

The generated `worker/tutor/corpus.json` is part of the Worker package. It includes original ImmersEE educational copy for the five active categories. The generator reads the active course registry, public component metadata, approved lesson and simulation copy, lab theory and objectives, formula definitions and glossary entries. The primary index contains 743 passages across 40 lessons and 145 source records, including external bibliographic records. Instructor review remains pending. Assessment prompts, answers and answer explanations are deliberately excluded from the tutor corpus, including formative challenge answers.

Publisher entries preserve title, attribution, year where available, chapter or section and URL. They are presented as further reading, with provenance distinct from the actual ImmersEE excerpts. The corpus includes no external full text. Search citations use stable passage IDs and link to current ImmersEE resources.

## Local intake and review

Private intake lives outside the repository and `public/`. It uses the operating system account and directory permissions. Use a directory restricted to the authorized reviewer and backup operators. The website has no file-upload or shared reference-library management route.

Use `npm run ai:library -- "<private-library-path>" <command>` with these commands:

| Command | Purpose |
| --- | --- |
| `ingest <source-file> <metadata.json>` | Validate source type, size, permissions metadata, digest and version; copy to the private version folder and extract. |
| `list` | Show versions, states, counts and errors. |
| `review <source-id> <version>` | Review page text, OCR flags and recorded source metadata alongside the original. |
| `approve <source-id> <version> --verified-rights-and-content` | Confirm rights, educational suitability, and extracted text after manual inspection. |
| `rebuild` | Create or refresh the local index using the latest approved version of each source. |
| `search "<phrase>"` | Search indexed excerpts locally. Retired versions are filtered before any result is displayed. |
| `retire <source-id> <version>` | Exclude an approved or pending version from further retrieval. Rebuild to select the latest remaining approved version automatically. |

Supported formats are unencrypted text-based PDF (up to 200 pages), UTF-8 TXT and UTF-8 Markdown, each up to 10 MiB. PDF extraction needs Poppler on PATH. Zero-based `pdfPageIndex` identifies the PDF page. The optional `printedPages` object maps those indexes to manually verified printed labels; the first physical PDF page is viewer page 1. Scanned or sparsely readable pages mark the entire record `ocr-required`, which blocks approval. OCR, diagram transcription and layout recovery remain manual. Review equations, diagrams, tables, units, section boundaries and page labels against the original. Run local intake with one authorized writer at a time.

Required metadata fields are `id`, `title`, `author`, `version`, `authorization`, `permissionNote` and `categories`. Optional fields include edition, year, chapter, section, HTTPS URL and the verified printed-page mapping. Authorization values are `original`, `public-domain`, `licensed` or `explicit-permission`. Record evidence demonstrating permission for the intended processing and audience. Never move private originals, extracted pages or the local index into `public/` or the repository. Publishing any additional rights-cleared material requires a distinct review and corpus change.

The local delivery includes synthetic PDF and Markdown intake examples. They demonstrate duplicate detection, page mapping, an OCR-required result, review, approval, index rebuilding, search and retirement.
