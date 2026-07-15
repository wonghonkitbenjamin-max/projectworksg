# PW Assessment Assistant

A tool for A-Level Project Work (PW, syllabus 8882) teachers in Singapore to get a **first-pass, AI-assisted analysis** of a student's written report (Project Summary, Paper 1a, or Individual Reflection, Paper 1b) before marking it.

Upload a student's report (PDF or Word) and it's assessed against three lenses — **critical thinking**, **inventive thinking**, and **information skills** — grounded in a MOE-aligned reference rubric. The output is a report for teachers: strengths and weaknesses per criterion, each backed by a specific quote from the student's own writing, plus concrete suggestions for how to advise the student and discussion questions to raise with them.

This is a decision-support tool, not an autograder. The teacher always reviews the analysis and makes the final call.

## How it works

1. **Reference criteria** (`/rubrics`) — a rubric defining each of the three criteria (definition, key sub-components, MOE assessment guardrails, and practical writing tips). It ships with sensible defaults seeded from a reference document, and teachers can edit it directly or upload a new reference document to auto-draft an update (always reviewed before saving — nothing is applied automatically).
2. **Assess a report** (`/`) — upload a student's report, pick whether it's a Project Summary or Individual Reflection (the two papers have slightly different grading guardrails), and run the assessment.
3. The backend extracts the report's text, sends it to Claude along with the current rubric, and gets back a structured assessment: a rating band per criterion, quoted strengths/weaknesses with explanations, teacher-facing coaching suggestions, and discussion questions.
4. Every quoted excerpt is cross-checked against the actual extracted report text server-side. If a quote can't be verified verbatim, it's flagged **⚠ unverified** in the UI rather than silently trusted.
5. Teachers can print the report (browser print → save as PDF) or download it as Markdown.

## Getting started

```bash
npm install
cp .env.example .env.local
# edit .env.local and set ANTHROPIC_API_KEY
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Without an API key set for the active provider, the app still runs and file upload/parsing works, but assessment requests will fail with a clear "not configured" error.

### Using Gemini instead of Claude

The LLM layer is provider-agnostic. To use Google's Gemini API — which has a free tier — instead of Claude, set in `.env.local`:

```bash
LLM_PROVIDER=gemini
GEMINI_API_KEY=your-key-from-https://aistudio.google.com/apikey
```

Gemini's free tier does not require a credit card, but note that on the free tier Google may use your prompts to improve their models — a real consideration since this app processes actual student writing. Also expect somewhat weaker analysis quality (less reliable quote grounding, shakier judgment calls) compared to Claude on this kind of nuanced assessment task.

## Data & privacy

- **Student reports are never persisted.** Uploaded files are parsed and sent to the LLM in memory for a single request/response; nothing is written to disk or a database. If you need an audit trail, that's a deliberate gap to fill in yourself (see below) rather than an oversight.
- **The rubric config is the only persisted state**, stored as JSON at `data/rubrics.json` (gitignored). Delete it (or use "Reset to Defaults" in the UI) to fall back to the built-in defaults in `src/lib/rubrics/defaults.ts`.
- Because real student work is sent to a third-party LLM API, check your school's data-handling policy and Anthropic's API data-retention terms before using this with actual student submissions.

## Architecture

- **Next.js 16 (App Router, TypeScript, Tailwind v4).**
- `src/lib/parsers/` — PDF (`unpdf`) and Word (`mammoth`) text extraction.
- `src/lib/rubrics/` — the rubric data model (Zod schema), built-in defaults, and a small file-based store. Swap `store.ts` for a real database if you need multi-instance deployment or a serverless/read-only filesystem (e.g. Vercel).
- `src/lib/llm/` — a provider-agnostic interface (`LLMProvider.generateStructured`) with two adapters: Claude (`claude.ts`, using the Anthropic SDK's structured-outputs support — `messages.parse` + `zodOutputFormat`) and Gemini (`gemini.ts`, using `@google/genai`'s `responseJsonSchema`). Both convert the same Zod schema to JSON Schema and validate the result the same way, so behavior is consistent across providers. Select the provider via the `LLM_PROVIDER` env var (`claude` or `gemini`); add a new adapter here and register it in `index.ts` to support another one.
- `src/lib/assessment/` — prompt construction, the assessment result schema, the quote-verification pass, and the orchestration in `engine.ts`.
- `src/app/api/` — route handlers: `POST /api/assess`, `GET|PUT|DELETE /api/rubrics`, `POST /api/rubrics/draft`.

## Known limitations

- Scanned/image-only PDFs have no extractable text and will be rejected with a clear message — there's no OCR step.
- Legacy `.doc` files aren't supported; only `.docx` and text-based PDF.
- The file-based rubric store assumes a single writable instance (fine for self-hosting on a school server or running locally; not suitable for serverless platforms with a read-only filesystem without swapping the store implementation).
- Rating bands (Exceeds / Meets / Below Expectations) are an AI-assisted first pass for teacher reference, not an official MOE grade.
