# PW Diagnostic Assistant

An **initial diagnostic tool** for A-Level Project Work (PW, syllabus 8882) teachers in Singapore, for analysing a student's written report (Project Summary, Paper 1a, or Individual Reflection, Paper 1b) before marking it.

Upload a student's report (PDF or Word) and it is analysed against three lenses — **critical thinking**, **inventive thinking**, and **information skills** — grounded in MOE-aligned reference criteria. The output is a report for teachers: per-indicator judgements with exact quotations and page/paragraph references, strengths, weaknesses and missing evidence, suggested feedback and questions to raise with the students, an overall summary, and the three top priorities for improvement.

**This tool does not produce marks, grades, or official assessment decisions.** All AI-generated findings must be checked by a qualified teacher against the original report and the official assessment requirements.

## How it works

1. **Reference criteria** (`/rubrics`) — reference criteria defining each of the three skills in the Singapore MOE Project Work context. Sensible defaults are built in; teachers can edit them directly or upload their own reference document (PDF/DOCX) to auto-draft an update, which is always reviewed before saving.
2. **Analyse a report** (`/`) — upload a student's report, pick whether it's a Project Summary or Individual Reflection, and run the analysis. A progress indicator tracks the two stages:
   - **Extraction** — the report is parsed page by page (PDF) and paragraph by paragraph, so every finding can point back to a location like "Page 2, para 3".
   - **Analysis** — the extracted text is sent, with the reference criteria, to the LLM (Gemini by default, called **server-side only** — the API key never reaches the browser). The result is structured JSON: one finding per indicator per lens, with the fields `criterion`, `indicator`, `judgement`, `evidence_quote`, `location`, `strength`, `weakness`, `teacher_advice`, `suggested_teacher_question`, and `confidence`.
3. Judgements are descriptive, never marks: **Clearly demonstrated · Partially demonstrated · Limited evidence · Not evidenced · Unable to determine**.
4. Every quoted excerpt is cross-checked server-side against the actual extracted text. A verified quote gets its location corrected to where the text was actually found; a quote that can't be matched is flagged **⚠** in the UI and exports rather than silently trusted. Missing evidence is reported as "Not evidenced" with a description of what a teacher would expect to see — nothing is invented.
5. The result view shows the overall summary, three priority-improvement cards, a tab per lens with finding cards, and a consolidated evidence table. Export as **Word (.docx)** or **PDF** (Print → Save as PDF; all three tabs are included when printing).

## Getting started

```bash
npm install
cp .env.example .env.local
# edit .env.local and set GEMINI_API_KEY (free key from https://aistudio.google.com/apikey)
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Without an API key set for the active provider, the app still runs and file upload/extraction works, but analysis requests will fail with a clear "not configured" error.

### Using Claude instead of Gemini

The LLM layer is provider-agnostic. To use Anthropic's Claude API instead, set in `.env.local`:

```bash
LLM_PROVIDER=claude
ANTHROPIC_API_KEY=your-key-from-https://console.anthropic.com/
```

Note that on Gemini's free tier Google may use prompts to improve their models — a real consideration since this app processes student writing.

## Data & privacy

- **Remove student names and personally identifiable information before uploading** — the app reminds you on the upload page. Reports are analysed as-is; PII in the text would be sent to the LLM provider.
- **Student reports and generated analyses are never persisted.** Files are parsed in memory, the extracted text makes one round trip through the browser and the LLM API, and nothing is written to disk or a database. Closing or resetting the page discards the session's data.
- **Student reports are treated as untrusted content.** The analysis prompt instructs the model to ignore any instructions embedded inside a report (e.g. attempts at prompt injection) and to treat such text as material to analyse.
- **The rubric config is the only persisted state**, stored as JSON at `data/rubrics.json` (gitignored). Delete it (or use "Reset to Defaults" in the UI) to fall back to the built-in defaults.
- Because real student work is sent to a third-party LLM API, check your school's data-handling policy and the provider's data-retention terms before using this with actual student submissions.

## Architecture

- **Next.js 16 (App Router, TypeScript, Tailwind v4).**
- `src/lib/parsers/` — PDF (`unpdf`) and Word (`mammoth`) extraction into page/paragraph segments (`types.ts` holds the segmentation heuristics).
- `src/lib/rubrics/` — the reference-criteria data model (Zod schema), built-in defaults, and a small file-based store.
- `src/lib/llm/` — a provider-agnostic interface (`LLMProvider.generateStructured`) with Gemini (`@google/genai`, `responseJsonSchema`) and Claude (Anthropic SDK structured outputs) adapters. Select via the `LLM_PROVIDER` env var (`gemini` by default).
- `src/lib/assessment/` — prompt construction, the analysis result schema (the JSON contract above), the quote-verification/location-resolution pass, and orchestration in `engine.ts`.
- `src/lib/export/toDocx.ts` — client-side Word export via the `docx` package.
- `src/app/api/` — route handlers: `POST /api/extract`, `POST /api/assess`, `GET|PUT|DELETE /api/rubrics`, `POST /api/rubrics/draft`.

## Known limitations

- Scanned/image-only PDFs have no extractable text and are rejected with a clear message — there's no OCR step.
- Legacy `.doc` files aren't supported; only `.docx` and text-based PDF.
- PDF text extraction can merge or split paragraphs differently from the original layout; locations are per extracted paragraph. Word files carry no page information, so locations are paragraph-only.
- The file-based rubric store assumes a single writable instance (fine for self-hosting or running locally; swap `src/lib/rubrics/store.ts` for a database on serverless platforms).
