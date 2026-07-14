import type { RubricConfig } from "./types";

/**
 * Seeded from the teacher-supplied reference document:
 * "Cognitive Pillars of Project Work and 21st Century Competencies"
 * (MOE Singapore, A-Level Project Work syllabus 8882 context).
 *
 * Editable at runtime via the /rubrics page — this is only the fallback
 * used until a teacher saves a custom version.
 */
export const DEFAULT_RUBRIC: RubricConfig = {
  version: 1,
  updatedAt: "2026-01-01T00:00:00.000Z",
  source: "default",
  overview:
    "Project Work serves as a primary enabler for 21st Century Competencies (21CC), facilitating an interdisciplinary approach where students move beyond subject-specific silos to address real-world issues. Within the MOE framework, these skills sit under two main pillars: Critical, Adaptive, and Inventive Thinking (CAIT), and Communication, Collaboration, and Information Skills — the ability to work with others and manage data ethically.",
  teacherRole:
    "Teachers should facilitate learning through multidirectional feedback that focuses on both the task and the thinking process behind it. Assessment should verify that work is the student's own effort and that they have applied information literacy to discern the quality of their sources.",
  criteria: [
    {
      id: "critical_thinking",
      name: "Critical Thinking",
      tagline: "Convergent Analysis",
      definition:
        "Critical thinking is the ability to analyze information objectively and make reasoned judgments based on evidence. In PW, it is a convergent process used to narrow down possibilities and find the most accurate path forward.",
      keyComponents: [
        {
          title: "Sound Reasoning",
          description:
            "Using evidence to explain decisions and using varied reasoning types appropriate to the situation.",
        },
        {
          title: "Making Judgments",
          description:
            "Evaluating evidence, points of view, and beliefs to draw sound conclusions.",
        },
        {
          title: "Systems Thinking",
          description:
            "Understanding how different parts of a complex whole interact to produce overall outcomes.",
        },
        {
          title: "Metacognition",
          description: "Monitoring and regulating one's own thinking processes.",
        },
      ],
      assessmentGuardrails:
        "To 'Exceed Expectations' in the Project Summary (Paper 1a), a group's ideas must be thoroughly analyzed and evaluated. In the Individual Reflection (Paper 1b), the student must demonstrate a thorough analysis of their learning or group ideas.",
      practicalWritingTips:
        "Use Socratic questioning to probe assumptions and implications. Explicitly state the rationale for choosing a specific target audience or methodology.",
    },
    {
      id: "inventive_thinking",
      name: "Inventive Thinking",
      tagline: "Divergent Innovation",
      definition:
        "Inventive thinking is the ability to explore possibilities and generate novel and useful ideas. It is a divergent process focused on expansion and curiosity.",
      keyComponents: [
        {
          title: "Idea Generation",
          description: "Exploring multiple pathways for problems that lack fixed solutions.",
        },
        {
          title: "Cognitive Flexibility",
          description:
            "Adjusting perspectives and strategies when faced with unexpected developments.",
        },
        {
          title: "Risk-Taking",
          description:
            "A willingness to tackle challenging problems even when success is uncertain or there is no obvious solution.",
        },
        {
          title: "Evaluation and Refinement",
          description:
            "Assessing ideas based on robust criteria to ensure they are practical and feasible.",
        },
      ],
      assessmentGuardrails:
        "A high-scoring project features ideas that are insightful and/or innovative. Students must avoid 'rehashed' ideas with little modification, which results in a lower grade.",
      practicalWritingTips:
        "Utilize tools like 'How Might We' (HMW) statements to reframe problems into opportunities. Avoid suggesting a solution prematurely within the problem definition.",
    },
    {
      id: "information_skills",
      name: "Information Skills",
      tagline: "Research and Ethics",
      definition:
        "Information skills involve the systematic gathering, evaluation, and ethical use of information to support project aims.",
      keyComponents: [
        {
          title: "Information Gathering",
          description:
            "Determining information needs, using appropriate search tools, and accessing knowledge across different domains (e.g. Science, Humanities, Business).",
        },
        {
          title: "Evaluation (ACE)",
          description: "Assessing information for its Accuracy, Credibility, and Currency.",
        },
        {
          title: "Ethical Usage",
          description:
            "Organizing information responsibly and adhering to academic integrity, including proper acknowledgment of all sources.",
        },
        {
          title: "Digital Literacy",
          description: "Leveraging digital platforms and tools to manage information effectively.",
        },
      ],
      assessmentGuardrails:
        "In the Project Summary, ideas must be well-supported by research findings. Failure to adequately support ideas with research indicates a failure to meet expectations.",
      practicalWritingTips:
        "Provide substantiation using a mix of primary (surveys, interviews) and secondary research. Maintain academic integrity, especially when using Generative AI, by providing in-text citations and referencing prompts.",
    },
  ],
};
