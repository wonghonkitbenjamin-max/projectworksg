"use client";

import { useRef, useState } from "react";
import {
  CRITERION_LABELS,
  CRITERION_ORDER,
  type CriterionRubric,
  type RubricConfig,
  type RubricConfigInput,
} from "@/lib/rubrics/types";

type Meta = Pick<RubricConfig, "version" | "updatedAt" | "source">;

function toEditable(config: RubricConfig): RubricConfigInput {
  return {
    overview: config.overview,
    teacherRole: config.teacherRole,
    criteria: config.criteria,
  };
}

function toMeta(config: RubricConfig): Meta {
  return { version: config.version, updatedAt: config.updatedAt, source: config.source };
}

export function RubricManager({ initialRubric }: { initialRubric: RubricConfig }) {
  const [rubric, setRubric] = useState<RubricConfigInput>(() => toEditable(initialRubric));
  const [meta, setMeta] = useState<Meta>(() => toMeta(initialRubric));

  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savedAt, setSavedAt] = useState<number | null>(null);

  const [drafting, setDrafting] = useState(false);
  const [draftError, setDraftError] = useState<string | null>(null);
  const [draftBanner, setDraftBanner] = useState<string | null>(null);
  const draftInputRef = useRef<HTMLInputElement>(null);

  function updateTopField(field: "overview" | "teacherRole", value: string) {
    setRubric((prev) => ({ ...prev, [field]: value }));
  }

  function updateCriterion(index: number, patch: Partial<CriterionRubric>) {
    setRubric((prev) => {
      const criteria = [...prev.criteria];
      criteria[index] = { ...criteria[index], ...patch };
      return { ...prev, criteria };
    });
  }

  function updateKeyComponent(
    critIndex: number,
    compIndex: number,
    field: "title" | "description",
    value: string
  ) {
    setRubric((prev) => {
      const criteria = [...prev.criteria];
      const components = [...criteria[critIndex].keyComponents];
      components[compIndex] = { ...components[compIndex], [field]: value };
      criteria[critIndex] = { ...criteria[critIndex], keyComponents: components };
      return { ...prev, criteria };
    });
  }

  function addKeyComponent(critIndex: number) {
    setRubric((prev) => {
      const criteria = [...prev.criteria];
      criteria[critIndex] = {
        ...criteria[critIndex],
        keyComponents: [...criteria[critIndex].keyComponents, { title: "", description: "" }],
      };
      return { ...prev, criteria };
    });
  }

  function removeKeyComponent(critIndex: number, compIndex: number) {
    setRubric((prev) => {
      const criteria = [...prev.criteria];
      criteria[critIndex] = {
        ...criteria[critIndex],
        keyComponents: criteria[critIndex].keyComponents.filter((_, i) => i !== compIndex),
      };
      return { ...prev, criteria };
    });
  }

  async function handleSave() {
    setSaving(true);
    setSaveError(null);
    setSavedAt(null);
    try {
      const res = await fetch("/api/rubrics", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(rubric),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not save changes.");
      setMeta(toMeta(data.rubric));
      setRubric(toEditable(data.rubric));
      setSavedAt(Date.now());
      setDraftBanner(null);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Could not save changes.");
    } finally {
      setSaving(false);
    }
  }

  async function handleResetToDefaults() {
    if (
      !window.confirm(
        "Reset all criteria to the built-in defaults? Any saved custom edits will be lost."
      )
    ) {
      return;
    }
    const res = await fetch("/api/rubrics", { method: "DELETE" });
    const data = await res.json();
    setRubric(toEditable(data.rubric));
    setMeta(toMeta(data.rubric));
    setDraftBanner(null);
    setSaveError(null);
    setSavedAt(null);
  }

  async function handleGenerateDraft() {
    const draftFile = draftInputRef.current?.files?.[0];
    if (!draftFile) {
      setDraftError("Choose a reference document first.");
      return;
    }
    setDrafting(true);
    setDraftError(null);
    try {
      const fd = new FormData();
      fd.append("file", draftFile);
      const res = await fetch("/api/rubrics/draft", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not draft a rubric from this document.");
      setRubric(data.draft as RubricConfigInput);
      setDraftBanner(
        `Draft generated from "${draftFile.name}" — review and edit below, then Save Changes to apply it.`
      );
    } catch (err) {
      setDraftError(err instanceof Error ? err.message : "Could not draft a rubric.");
    } finally {
      setDrafting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">Reference Criteria</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400">
          This is the MOE-aligned rubric every assessment is grounded in. Edit it directly, or upload a new
          reference document to auto-draft an update for you to review.
        </p>
        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
          Currently: <span className="font-medium">{meta.source === "custom" ? "custom" : "built-in default"}</span>{" "}
          (v{meta.version}, updated {new Date(meta.updatedAt).toLocaleString()})
        </p>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300">
          Draft from a reference document
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Upload a PDF or Word document (e.g. an updated MOE circular) and an AI draft will populate the
          fields below for you to review — nothing is saved until you click Save Changes.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <input
            ref={draftInputRef}
            type="file"
            accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            className="text-sm text-slate-600 dark:text-slate-400"
          />
          <button
            type="button"
            onClick={handleGenerateDraft}
            disabled={drafting}
            className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {drafting ? "Generating draft…" : "Generate Draft"}
          </button>
        </div>
        {draftError && <p className="mt-2 text-sm text-red-700 dark:text-red-400">{draftError}</p>}
        {draftBanner && (
          <p className="mt-2 rounded-md bg-blue-50 px-3 py-2 text-sm text-blue-800 dark:bg-blue-500/10 dark:text-blue-300">
            {draftBanner}
          </p>
        )}
      </section>

      <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <LabeledTextarea
          label="Overview"
          value={rubric.overview}
          onChange={(v) => updateTopField("overview", v)}
          rows={3}
        />
        <LabeledTextarea
          label="Teacher's role in assessment"
          value={rubric.teacherRole}
          onChange={(v) => updateTopField("teacherRole", v)}
          rows={3}
        />
      </section>

      {CRITERION_ORDER.map((id, index) => {
        const criterion = rubric.criteria[index];
        if (!criterion) return null;
        return (
          <section
            key={id}
            className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
          >
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              {CRITERION_LABELS[id]}
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <LabeledInput
                label="Display name"
                value={criterion.name}
                onChange={(v) => updateCriterion(index, { name: v })}
              />
              <LabeledInput
                label="Tagline"
                value={criterion.tagline}
                onChange={(v) => updateCriterion(index, { tagline: v })}
              />
            </div>
            <LabeledTextarea
              label="Definition"
              value={criterion.definition}
              onChange={(v) => updateCriterion(index, { definition: v })}
              rows={2}
            />

            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Key components</span>
                <button
                  type="button"
                  onClick={() => addKeyComponent(index)}
                  className="text-xs font-medium text-blue-700 hover:underline dark:text-blue-400"
                >
                  + Add component
                </button>
              </div>
              <div className="space-y-3">
                {criterion.keyComponents.map((component, compIndex) => (
                  <div key={compIndex} className="flex gap-2 rounded-lg bg-slate-50 p-3 dark:bg-slate-800/60">
                    <div className="flex-1 space-y-2">
                      <input
                        type="text"
                        value={component.title}
                        onChange={(e) => updateKeyComponent(index, compIndex, "title", e.target.value)}
                        placeholder="Title"
                        className="w-full rounded-md border border-slate-300 px-2 py-1 text-sm font-medium text-slate-900 focus:border-slate-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                      />
                      <textarea
                        value={component.description}
                        onChange={(e) => updateKeyComponent(index, compIndex, "description", e.target.value)}
                        placeholder="Description"
                        rows={2}
                        className="w-full rounded-md border border-slate-300 px-2 py-1 text-sm text-slate-900 focus:border-slate-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => removeKeyComponent(index, compIndex)}
                      className="self-start text-xs font-medium text-red-600 hover:underline dark:text-red-400"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <LabeledTextarea
              label="Assessment guardrails"
              value={criterion.assessmentGuardrails}
              onChange={(v) => updateCriterion(index, { assessmentGuardrails: v })}
              rows={3}
            />
            <LabeledTextarea
              label="Practical writing tips"
              value={criterion.practicalWritingTips}
              onChange={(v) => updateCriterion(index, { practicalWritingTips: v })}
              rows={2}
            />
          </section>
        );
      })}

      <div className="sticky bottom-4 flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white/95 p-4 shadow-md backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
        <button
          type="button"
          onClick={handleResetToDefaults}
          className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          Reset to Defaults
        </button>
        <div className="flex items-center gap-3">
          {saveError && <span className="text-sm text-red-700 dark:text-red-400">{saveError}</span>}
          {savedAt && !saveError && (
            <span className="text-sm text-emerald-700 dark:text-emerald-400">Saved</span>
          )}
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 disabled:opacity-50 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
          >
            {saving ? "Saving…" : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}

function LabeledInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-medium text-slate-700 dark:text-slate-300">{label}</span>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
      />
    </label>
  );
}

function LabeledTextarea({
  label,
  value,
  onChange,
  rows,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows: number;
}) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-medium text-slate-700 dark:text-slate-300">{label}</span>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={rows}
        className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
      />
    </label>
  );
}
