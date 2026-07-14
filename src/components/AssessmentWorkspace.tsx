"use client";

import { useRef, useState } from "react";
import type { ReportType } from "@/lib/assessment/prompt";
import type { VerifiedAssessmentResult } from "@/lib/assessment/schema";
import { AssessmentReport } from "./AssessmentReport";

type Status = "idle" | "loading" | "error";

const ACCEPTED_EXTENSIONS = [".pdf", ".docx"];

function hasAcceptedExtension(name: string): boolean {
  const lower = name.toLowerCase();
  return ACCEPTED_EXTENSIONS.some((ext) => lower.endsWith(ext));
}

export function AssessmentWorkspace() {
  const [file, setFile] = useState<File | null>(null);
  const [label, setLabel] = useState("");
  const [reportType, setReportType] = useState<ReportType>("project_summary");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<VerifiedAssessmentResult | null>(null);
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
      setError("Please choose a report to assess first.");
      return;
    }

    setStatus("loading");
    setError(null);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("reportType", reportType);

    try {
      const res = await fetch("/api/assess", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Something went wrong while assessing the report.");
      }
      setResult(data.result as VerifiedAssessmentResult);
      setStatus("idle");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setStatus("idle");
    }
  }

  function handleReset() {
    setResult(null);
    setFile(null);
    setLabel("");
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  if (result && file) {
    return (
      <AssessmentReport result={result} fileName={file.name} label={label || undefined} onReset={handleReset} />
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
          Assess a Project Work Report
        </h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400">
          Upload a student&apos;s report to get a first-pass analysis across critical thinking, inventive
          thinking, and information skills — grounded in your reference criteria. Use it to spot strengths,
          gaps, and talking points before you sit down to mark and give feedback.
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
          <legend className="mb-2 text-sm font-medium text-slate-700 dark:text-slate-300">Report type</legend>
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
            placeholder="e.g. Group 4B — Jane Tan"
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            For your own reference only — shown on the report and any export, not sent for analysis.
          </p>
        </div>

        {error && (
          <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/50 dark:bg-red-500/10 dark:text-red-400">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={status === "loading" || !file}
          className="w-full rounded-md bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
        >
          {status === "loading" ? "Analyzing report… this can take about a minute" : "Run Assessment"}
        </button>
      </form>
    </div>
  );
}
