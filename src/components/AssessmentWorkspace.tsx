"use client";

import { useRef, useState } from "react";
import type { ReportType } from "@/lib/assessment/prompt";
import type { VerifiedAnalysisResult } from "@/lib/assessment/schema";
import type { DocumentSegment } from "@/lib/parsers";
import { AssessmentReport } from "./AssessmentReport";

type Stage = "idle" | "extracting" | "analysing";

const ACCEPTED_EXTENSIONS = [".pdf", ".docx"];

function hasAcceptedExtension(name: string): boolean {
  const lower = name.toLowerCase();
  return ACCEPTED_EXTENSIONS.some((ext) => lower.endsWith(ext));
}

interface ExtractResponse {
  segments: DocumentSegment[];
  pageCount: number | null;
  paragraphCount: number;
}

async function readJsonOrThrow(res: Response, fallback: string) {
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error((data && data.error) || fallback);
  return data;
}

export function AssessmentWorkspace() {
  const [file, setFile] = useState<File | null>(null);
  const [label, setLabel] = useState("");
  const [reportType, setReportType] = useState<ReportType>("project_summary");
  const [stage, setStage] = useState<Stage>("idle");
  const [extraction, setExtraction] = useState<ExtractResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<VerifiedAnalysisResult | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  function pickFile(candidate: File | undefined | null) {
    if (!candidate) return;
    if (!hasAcceptedExtension(candidate.name)) {
      setError("Please upload a PDF or Word (.docx) file.");
      return;
    }
    setError(null);
    setFile(candidate);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) {
      setError("Please choose a report to analyse first.");
      return;
    }

    setError(null);
    setExtraction(null);

    try {
      // Stage 1 — extract the report page by page / paragraph by paragraph.
      setStage("extracting");
      const formData = new FormData();
      formData.append("file", file);
      const extractRes = await fetch("/api/extract", { method: "POST", body: formData });
      const extracted = (await readJsonOrThrow(
        extractRes,
        "Something went wrong while extracting the report."
      )) as ExtractResponse;
      setExtraction(extracted);

      // Stage 2 — analyse the extracted text against the three lenses.
      setStage("analysing");
      const assessRes = await fetch("/api/assess", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileName: file.name,
          reportType,
          segments: extracted.segments,
        }),
      });
      const data = await readJsonOrThrow(
        assessRes,
        "Something went wrong while analysing the report."
      );
      setResult(data.result as VerifiedAnalysisResult);
      setStage("idle");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setStage("idle");
    }
  }

  function handleReset() {
    setResult(null);
    setExtraction(null);
    setFile(null);
    setLabel("");
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  if (result && file) {
    return (
      <AssessmentReport
        result={result}
        fileName={file.name}
        label={label || undefined}
        onReset={handleReset}
      />
    );
  }

  const busy = stage !== "idle";

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
          Analyse a Project Work Report
        </h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400">
          Upload a student&apos;s report for an initial diagnostic across critical thinking, inventive
          thinking, and information skills — grounded in your reference criteria. Use it to spot
          strengths, gaps, and talking points before you mark and give feedback.
        </p>
      </div>

      <div className="mb-5 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-900 dark:border-sky-900/50 dark:bg-sky-500/10 dark:text-sky-300">
        <p className="font-semibold">Before you upload — protect student privacy</p>
        <p className="mt-1">
          Please remove student names, class/index numbers, and any other personally identifiable
          information from the report before uploading. Files are processed in memory for this
          analysis only and are never stored — but the text is sent to a third-party AI service, so
          it should not contain personal data.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragActive(false);
            pickFile(e.dataTransfer.files?.[0]);
          }}
          onClick={() => inputRef.current?.click()}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-10 text-center transition-colors ${
            dragActive
              ? "border-slate-500 bg-slate-50 dark:bg-slate-800/50"
              : "border-slate-300 hover:border-slate-400 dark:border-slate-700"
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            className="hidden"
            onChange={(e) => pickFile(e.target.files?.[0])}
          />
          {file ? (
            <>
              <p className="font-medium text-slate-900 dark:text-slate-100">{file.name}</p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {(file.size / 1024).toFixed(0)} KB — click or drop to replace
              </p>
            </>
          ) : (
            <>
              <p className="font-medium text-slate-900 dark:text-slate-100">
                Drop a PDF or Word (.docx) file here
              </p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">or click to browse</p>
            </>
          )}
        </div>

        <fieldset>
          <legend className="mb-2 text-sm font-medium text-slate-700 dark:text-slate-300">
            Report type
          </legend>
          <div className="flex flex-col gap-2 sm:flex-row sm:gap-4">
            <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
              <input
                type="radio"
                name="reportType"
                checked={reportType === "project_summary"}
                onChange={() => setReportType("project_summary")}
              />
              Project Summary (Paper 1a)
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
              <input
                type="radio"
                name="reportType"
                checked={reportType === "individual_reflection"}
                onChange={() => setReportType("individual_reflection")}
              />
              Individual Reflection (Paper 1b)
            </label>
          </div>
        </fieldset>

        <div>
          <label
            htmlFor="label"
            className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300"
          >
            Reference label (optional)
          </label>
          <input
            id="label"
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="e.g. Group 4B"
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            For your own reference only — shown on the report and any export, not sent for analysis.
            Avoid student names here too.
          </p>
        </div>

        {error && (
          <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/50 dark:bg-red-500/10 dark:text-red-400">
            {error}
          </div>
        )}

        {busy && <ProgressSteps stage={stage} extraction={extraction} />}

        <button
          type="submit"
          disabled={busy || !file}
          className="w-full rounded-md bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
        >
          {busy ? "Working…" : "Run Analysis"}
        </button>

        <p className="text-xs text-slate-500 dark:text-slate-400">
          AI-generated findings are an initial diagnostic only, not marks or official assessment
          decisions. They must be checked by a qualified teacher against the original report and the
          official assessment requirements.
        </p>
      </form>
    </div>
  );
}

function ProgressSteps({
  stage,
  extraction,
}: {
  stage: Stage;
  extraction: ExtractResponse | null;
}) {
  const extractDone = stage === "analysing";
  const extractionSummary = extraction
    ? extraction.pageCount !== null
      ? `${extraction.pageCount} page${extraction.pageCount === 1 ? "" : "s"}, ${extraction.paragraphCount} paragraphs extracted`
      : `${extraction.paragraphCount} paragraphs extracted`
    : null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
    >
      <ProgressStep
        state={extractDone ? "done" : "active"}
        title="Extracting the report"
        detail={
          extractDone && extractionSummary
            ? extractionSummary
            : "Reading the file page by page and paragraph by paragraph…"
        }
      />
      <ProgressStep
        state={extractDone ? "active" : "pending"}
        title="Analysing against the three lenses"
        detail={
          extractDone
            ? "Checking critical thinking, inventive thinking, and information skills — this can take a minute or two…"
            : "Waits for extraction to finish."
        }
      />
    </div>
  );
}

function ProgressStep({
  state,
  title,
  detail,
}: {
  state: "pending" | "active" | "done";
  title: string;
  detail: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center">
        {state === "done" ? (
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-600 text-xs text-white">
            ✓
          </span>
        ) : state === "active" ? (
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-slate-700 dark:border-slate-600 dark:border-t-slate-200" />
        ) : (
          <span className="h-3 w-3 rounded-full border-2 border-slate-300 dark:border-slate-600" />
        )}
      </span>
      <div>
        <p
          className={`text-sm font-medium ${
            state === "pending"
              ? "text-slate-400 dark:text-slate-500"
              : "text-slate-900 dark:text-slate-100"
          }`}
        >
          {title}
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400">{detail}</p>
      </div>
    </div>
  );
}
