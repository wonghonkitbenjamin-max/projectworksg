import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from "docx";
import type { VerifiedAnalysisResult, VerifiedFinding } from "@/lib/assessment/schema";
import {
  CRITERION_LABELS,
  CRITERION_ORDER,
  describeRubricMeta,
  type RubricMeta,
} from "@/lib/rubrics/types";

export const EXPORT_DISCLAIMER =
  "AI-generated initial diagnostic — not a mark, grade, or official assessment decision. All findings must be checked by a qualified teacher against the original report and the official assessment requirements. Quotes marked ⚠ could not be verified verbatim against the extracted report text.";

function heading(text: string, level: (typeof HeadingLevel)[keyof typeof HeadingLevel]) {
  return new Paragraph({ heading: level, children: [new TextRun(text)] });
}

function body(text: string, opts?: { italic?: boolean; bold?: boolean }) {
  return new Paragraph({
    spacing: { after: 120 },
    children: [new TextRun({ text, italics: opts?.italic, bold: opts?.bold })],
  });
}

function labelled(label: string, text: string) {
  return new Paragraph({
    spacing: { after: 120 },
    children: [new TextRun({ text: `${label}: `, bold: true }), new TextRun(text)],
  });
}

function findingParagraphs(f: VerifiedFinding): Paragraph[] {
  const out: Paragraph[] = [
    new Paragraph({
      spacing: { before: 200, after: 80 },
      children: [
        new TextRun({ text: f.indicator, bold: true }),
        new TextRun({ text: ` — ${f.judgement} (confidence: ${f.confidence})` }),
      ],
    }),
  ];
  if (f.evidence_quote) {
    out.push(
      new Paragraph({
        spacing: { after: 80 },
        indent: { left: 360 },
        children: [
          new TextRun({ text: `“${f.evidence_quote}”`, italics: true }),
          new TextRun({
            text: ` (${f.location || "location unknown"})${f.quote_verified === false ? " ⚠ not found in extracted text" : ""}`,
          }),
        ],
      })
    );
  }
  if (f.strength) out.push(labelled("Strength", f.strength));
  if (f.weakness) out.push(labelled("Weakness / missing evidence", f.weakness));
  out.push(labelled("Feedback to give", f.teacher_advice));
  out.push(labelled("Question to ask", f.suggested_teacher_question));
  return out;
}

function tableCell(text: string, opts?: { header?: boolean }) {
  return new TableCell({
    margins: { top: 60, bottom: 60, left: 100, right: 100 },
    children: [
      new Paragraph({ children: [new TextRun({ text, bold: opts?.header, size: 18 })] }),
    ],
  });
}

function evidenceTable(findings: VerifiedFinding[]): Table {
  const header = new TableRow({
    tableHeader: true,
    children: ["Lens", "Indicator", "Judgement", "Evidence quote", "Location", "Confidence"].map(
      (t) => tableCell(t, { header: true })
    ),
  });
  const rows = findings.map(
    (f) =>
      new TableRow({
        children: [
          tableCell(CRITERION_LABELS[f.criterion]),
          tableCell(f.indicator),
          tableCell(f.judgement),
          tableCell(
            f.evidence_quote
              ? `“${f.evidence_quote}”${f.quote_verified === false ? " ⚠" : ""}`
              : "—"
          ),
          tableCell(f.location || "—"),
          tableCell(f.confidence),
        ],
      })
  );
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top: { style: BorderStyle.SINGLE, size: 2, color: "999999" },
      bottom: { style: BorderStyle.SINGLE, size: 2, color: "999999" },
      left: { style: BorderStyle.SINGLE, size: 2, color: "999999" },
      right: { style: BorderStyle.SINGLE, size: 2, color: "999999" },
      insideHorizontal: { style: BorderStyle.SINGLE, size: 2, color: "cccccc" },
      insideVertical: { style: BorderStyle.SINGLE, size: 2, color: "cccccc" },
    },
    rows: [header, ...rows],
  });
}

export async function analysisToDocxBlob(
  result: VerifiedAnalysisResult,
  meta: { fileName: string; label?: string; criteriaMeta: RubricMeta; generatedAt: Date }
): Promise<Blob> {
  const children: (Paragraph | Table)[] = [
    new Paragraph({
      heading: HeadingLevel.TITLE,
      alignment: AlignmentType.LEFT,
      children: [
        new TextRun(`Project Work Diagnostic — ${result.document_title_guess || meta.fileName}`),
      ],
    }),
  ];

  if (meta.label) children.push(labelled("Reference", meta.label));
  children.push(labelled("File", meta.fileName));
  children.push(labelled("Generated", meta.generatedAt.toLocaleString()));
  children.push(labelled("Analysed against", describeRubricMeta(meta.criteriaMeta)));
  children.push(body(EXPORT_DISCLAIMER, { italic: true }));

  children.push(heading("Overall Summary", HeadingLevel.HEADING_1));
  children.push(body(result.overall_summary));

  children.push(heading("Top 3 Priorities for Improvement", HeadingLevel.HEADING_1));
  result.priority_areas.forEach((p, i) => {
    children.push(
      new Paragraph({
        spacing: { before: 160, after: 80 },
        children: [
          new TextRun({ text: `${i + 1}. ${p.title}`, bold: true }),
          new TextRun({ text: ` (${CRITERION_LABELS[p.criterion]})` }),
        ],
      })
    );
    children.push(body(p.description));
    children.push(labelled("Next step", p.suggested_action));
  });

  for (const id of CRITERION_ORDER) {
    const summary = result.criterion_summaries.find((c) => c.criterion === id);
    const findings = result.findings.filter((f) => f.criterion === id);
    children.push(heading(CRITERION_LABELS[id], HeadingLevel.HEADING_1));
    if (summary) {
      children.push(labelled("Overall", summary.overall_judgement));
      children.push(body(summary.summary));
    }
    for (const f of findings) children.push(...findingParagraphs(f));
  }

  children.push(heading("Evidence Table", HeadingLevel.HEADING_1));
  children.push(evidenceTable(result.findings));
  children.push(body(""));
  children.push(body(EXPORT_DISCLAIMER, { italic: true }));

  const doc = new Document({ sections: [{ children }] });
  return Packer.toBlob(doc);
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
