import { IS_LITE_PLUS_EDITION, isEditionVersionVisible } from "@/lib/edition";

/**
 * Client-safe metadata for Star-AI generations.
 * No secrets or provider model IDs â€” the backend alone decides which model runs.
 */

export type StarVersion = "2.0" | "3.0" | "4.0" | "5.0" | "programming";

export type GeneratedFileKind = "docx" | "pptx" | "pdf" | "xlsx" | "csv" | "txt";

export type ResponseStyle =
  | "balanced"
  | "creative"
  | "precise"
  | "friendly"
  | "professional"
  | "short"
  | "detailed";

export const RESPONSE_STYLES: { id: ResponseStyle; label: string; hint: string }[] = [
  { id: "balanced", label: "Balanced", hint: "Clear, neutral, well-rounded" },
  { id: "creative", label: "Creative", hint: "Imaginative and expressive" },
  { id: "precise", label: "Precise", hint: "Exact, minimal speculation" },
  { id: "friendly", label: "Friendly", hint: "Warm and conversational" },
  { id: "professional", label: "Professional", hint: "Formal business tone" },
  { id: "short", label: "Short", hint: "Tight, to the point" },
  { id: "detailed", label: "Detailed", hint: "Thorough and structured" },
];

export type CapabilityCard = {
  title: string;
  description: string;
  icon: string;
  prompt: string;
};

export type VersionMeta = {
  id: StarVersion;
  name: string;
  badge: string;
  subtitle: string;
  tagline: string;
  advanced: boolean;
  capabilities: string[];
  cards: CapabilityCard[];
  examples: string[];
  supportsImages: boolean;
  supportsFiles: boolean;
  /** Creating downloadable documents is available from 4.0 onward. */
  supportsFileCreation: boolean;
};

export const VERSIONS: Record<StarVersion, VersionMeta> = {
  "2.0": {
    id: "2.0",
    name: "Star-AI 2.0",
    badge: "Star-AI 2.0",
    subtitle: "Smart AI for everyday tasks",
    tagline: "Fast, simple and reliable",
    advanced: false,
    capabilities: [
      "General conversation",
      "Question answering",
      "Text generation",
      "Summarization",
      "Translation",
      "Coding assistance",
      "Mathematics",
      "Creative writing",
      "Basic reasoning",
    ],
    cards: [
      {
        title: "Ask anything",
        description: "Quick answers to everyday questions",
        icon: "sparkle",
        prompt: "Explain how solar panels work in simple terms.",
      },
      {
        title: "Write",
        description: "Emails, posts and creative text",
        icon: "pen",
        prompt: "Write a short, friendly email asking my team for project updates.",
      },
      {
        title: "Translate",
        description: "Natural translation between languages",
        icon: "languages",
        prompt: "Translate this to Persian: 'The meeting has been moved to Monday at 9am.'",
      },
      {
        title: "Code",
        description: "Snippets, fixes and explanations",
        icon: "code",
        prompt: "Write a JavaScript function that debounces another function.",
      },
    ],
    examples: [
      "Summarize the theory of relativity in 5 bullet points",
      "Give me a 20-minute healthy dinner recipe",
      "Fix this SQL query and explain the bug",
    ],
    supportsImages: false,
    supportsFiles: true,
    supportsFileCreation: false,
  },
  "3.0": {
    id: "3.0",
    name: "Star-AI 3.0",
    badge: "Star-AI 3.0",
    subtitle: "Advanced intelligence for complex tasks",
    tagline: "Advanced Mode",
    advanced: true,
    capabilities: [
      "Advanced reasoning",
      "Complex problem solving",
      "Coding",
      "Debugging",
      "Mathematics",
      "Translation",
      "Long-form writing",
      "Summarization",
      "Creative generation",
      "Data analysis",
      "Multi-step reasoning",
      "File understanding",
      "Image understanding",
      "Image generation",
      "Conversation memory",
      "Context-aware responses",
    ],
    cards: [
      {
        title: "Advanced Reasoning",
        description: "Multi-step thinking on hard problems",
        icon: "brain",
        prompt: "Design a fair scheduling algorithm for 3 teams across 4 timezones and justify it.",
      },
      {
        title: "Code & Debug",
        description: "Architecture, refactors, root-cause fixes",
        icon: "bug",
        prompt: "Here is a React component that re-renders too often. Diagnose and refactor it.",
      },
      {
        title: "Analyze",
        description: "Data, trends and structured insight",
        icon: "chart",
        prompt: "Analyze this CSV of monthly sales and tell me what is driving the decline.",
      },
      {
        title: "Create",
        description: "Long-form and original generation",
        icon: "wand",
        prompt: "Write the opening chapter of a hard sci-fi novel set on a dying star.",
      },
      {
        title: "Create Image",
        description: "Generate an image directly in the chat",
        icon: "image",
        prompt: "Create an image of a futuristic city at sunset.",
      },
      {
        title: "Understand Files",
        description: "PDF, DOCX, CSV, JSON and images",
        icon: "file",
        prompt: "Summarize the attached document and extract every action item.",
      },
      {
        title: "Complex Problems",
        description: "Research-grade, multi-constraint tasks",
        icon: "orbit",
        prompt: "Plan a migration from a monolith to services with zero downtime and a rollback path.",
      },
    ],
    examples: [
      "Prove that the square root of 2 is irrational, step by step",
      "Compare three caching strategies for a read-heavy API",
      "Turn this messy spec into a prioritized engineering plan",
    ],
    supportsImages: true,
    supportsFiles: true,
    supportsFileCreation: false,
  },
  "4.0": {
    id: "4.0",
    name: "Star-AI 4.0",
    badge: "Star-AI 4.0",
    subtitle: "Next-generation intelligence",
    tagline: "Next-Generation Mode",
    advanced: true,
    capabilities: [
      "Advanced reasoning",
      "Complex problem solving",
      "Coding and debugging",
      "Mathematics",
      "Long-form writing",
      "Data analysis",
      "Image understanding",
      "Image generation",
      "File understanding",
      "Document creation",
      "Multi-step reasoning",
      "Context-aware responses",
    ],
    cards: [
      {
        title: "Deep Reasoning",
        description: "Work through complex problems carefully",
        icon: "brain",
        prompt: "Analyze this difficult problem step by step and explain the assumptions.",
      },
      {
        title: "Code & Build",
        description: "Design, debug and improve software",
        icon: "code",
        prompt: "Review this code, identify bugs, and suggest a robust fix.",
      },
      {
        title: "Analyze Data",
        description: "Extract useful patterns and insights",
        icon: "chart",
        prompt: "Analyze this dataset and summarize the most important findings.",
      },
      {
        title: "Create Image",
        description: "Generate and save images in chat",
        icon: "image",
        prompt: "Create a cinematic image of a mountain lake at sunrise.",
      },
      {
        title: "Create a File",
        description: "Generate Word, PowerPoint, PDF or Excel files",
        icon: "file",
        prompt: "Create a Word document about renewable energy with clear sections.",
      },
      {
        title: "Understand Files",
        description: "Work with documents and images",
        icon: "file",
        prompt: "Summarize the attached file and list its key points.",
      },
    ],
    examples: [
      "Compare multiple solutions and explain their trade-offs",
      "Debug this program and provide a corrected version",
      "Create a detailed plan with risks and fallback steps",
    ],
    supportsImages: true,
    supportsFiles: true,
    supportsFileCreation: true,
  },
  "programming": {
    id: "programming",
    name: "Star-AI Programming",
    badge: "Programming",
    subtitle: "Dedicated intelligence for software development",
    tagline: "Developer Mode",
    advanced: true,
    capabilities: [
      "Software architecture",
      "Code generation",
      "Debugging and troubleshooting",
      "Code review and refactoring",
      "Testing and quality",
      "API and database development",
      "Performance and security",
      "Technical documentation",
    ],
    cards: [
      {
        title: "Build software",
        description: "Design and implement a feature",
        icon: "code",
        prompt: "Help me design and implement a software feature. Ask for the missing requirements, then provide a practical plan and clean code.",
      },
      {
        title: "Debug code",
        description: "Find the root cause and fix it",
        icon: "bug",
        prompt: "Review this code, identify the root cause of the bug, and provide a corrected implementation with an explanation.",
      },
      {
        title: "Code review",
        description: "Improve quality, security and performance",
        icon: "chart",
        prompt: "Perform a thorough code review. Identify correctness, security, performance and maintainability issues, then suggest fixes.",
      },
      {
        title: "Create tests",
        description: "Build reliable automated tests",
        icon: "file",
        prompt: "Create a focused automated test suite for this code, covering normal cases, edge cases and failure conditions.",
      },
    ],
    examples: [
      "Design a scalable REST API with authentication and database schema",
      "Refactor this component and remove unnecessary re-renders",
      "Explain this error and give me a minimal corrected implementation",
    ],
    supportsImages: false,
    supportsFiles: true,
    supportsFileCreation: true,
  },
  "5.0": {
    id: "5.0",
    name: "Star-AI 5.0 Beta",
    badge: "Star-AI 5.0 Beta",
    subtitle: "Experimental next-generation AI",
    tagline: "Experimental Beta · Unstable",
    advanced: true,
    capabilities: [
      "Experimental advanced reasoning",
      "Complex problem solving",
      "Coding and debugging",
      "Image generation",
      "Document creation",
      "Data analysis",
      "Multi-step reasoning",
    ],
    cards: [
      {
        title: "Experimental Reasoning",
        description: "Try the experimental 5.0 Beta model",
        icon: "brain",
        prompt: "Explore a difficult problem and explain a practical solution.",
      },
      {
        title: "Create an Image",
        description: "Generate an image directly in chat",
        icon: "image",
        prompt: "Create an image of a futuristic city at sunset.",
      },
      {
        title: "Create a Document",
        description: "Generate a downloadable document",
        icon: "file",
        prompt: "Create a Word document explaining renewable energy.",
      },
    ],
    examples: [
      "Create an image of a peaceful mountain lake",
      "Make a PowerPoint about the solar system",
      "Analyze this problem and suggest a solution",
    ],
    supportsImages: true,
    supportsFiles: true,
    supportsFileCreation: true,
  }
};

export const VERSION_LIST: VersionMeta[] = (
  Object.values(VERSIONS) as VersionMeta[]
).filter((version) => isEditionVersionVisible(version.id));

/* ------------------------------------------------------------------ *
 * Version catalog â€” the SINGLE source of truth for which Star-AI
 * versions exist and which ones are unlocked.
 *
 * To unlock a version in a future phase: flip `enabled` to true here
 * (and add its runtime config on the server). The whole UI follows.
 * ------------------------------------------------------------------ */

export type StarVersionId =
  | "2.0"
  | "3.0"
  | "4.0"
  | "5.0"
  | "programming"
  | "5.5"
  | "6.2";

export type VersionCatalogEntry = {
  id: StarVersionId;
  /** Always displayed in full. */
  name: string;
  emoji: string;
  subtitle: string;
  /** Visual identity key -> [data-star-version-theme] tokens in styles.css */
  theme: string;
  /** Accent pair used for the selector swatch. */
  swatch: [string, string];
  enabled: boolean;
};

const ALL_VERSION_CATALOG: VersionCatalogEntry[] = [
  {
    id: "2.0",
    name: "Star-AI 2.0",
    emoji: "⭐",
    subtitle: "Modern blue technology",
    theme: "tech-blue",
    swatch: ["oklch(0.68 0.18 275)", "oklch(0.72 0.16 225)"],
    enabled: true,
  },
  {
    id: "3.0",
    name: "Star-AI 3.0",
    emoji: "⭐",
    subtitle: "Advanced blue / purple cosmic",
    theme: "cosmic-violet",
    swatch: ["oklch(0.79 0.15 330)", "oklch(0.82 0.14 195)"],
    enabled: true,
  },
  {
    id: "4.0",
    name: "Star-AI 4.0",
    emoji: "🚀",
    subtitle: "Futuristic cyan / blue",
    theme: "futuristic-cyan",
    swatch: ["oklch(0.82 0.14 200)", "oklch(0.7 0.16 245)"],
    enabled: true,
  },
  {
    id: "5.0",
    name: "Star-AI 5.0 Beta",
    emoji: "🔥",
    subtitle: "Experimental Beta · Unstable",
    theme: "cosmic-energy",
    swatch: ["oklch(0.75 0.2 35)", "oklch(0.7 0.19 320)"],
    enabled: true,
  },
  {
    id: "programming",
    name: "Star-AI Programming",
    emoji: "💻",
    subtitle: "Futuristic developer / code",
    theme: "developer",
    swatch: ["oklch(0.8 0.19 150)", "oklch(0.72 0.13 205)"],
    enabled: IS_LITE_PLUS_EDITION,
  },
  {
    id: "5.5",
    name: "Star-AI 5.5",
    emoji: "⚡",
    subtitle: "Premium cosmic",
    theme: "premium-cosmic",
    swatch: ["oklch(0.85 0.15 95)", "oklch(0.72 0.17 300)"],
    enabled: false,
  },
  {
    id: "6.2",
    name: "Star-AI 6.2",
    emoji: "🌌",
    subtitle: "Flagship deep space",
    theme: "deep-space",
    swatch: ["oklch(0.62 0.2 285)", "oklch(0.84 0.12 210)"],
    enabled: false,
  },
];

export const VERSION_CATALOG: VersionCatalogEntry[] = ALL_VERSION_CATALOG.filter((entry) =>
  isEditionVersionVisible(entry.id),
);

export const UNLOCKED_VERSIONS = VERSION_CATALOG.filter((v) => v.enabled);
export const LOCKED_VERSIONS = VERSION_CATALOG.filter((v) => !v.enabled);

export function isVersionUnlocked(id: StarVersionId): boolean {
  return VERSION_CATALOG.some((v) => v.id === id && v.enabled);
}

/** Only unlocked ids that the chat runtime actually supports today. */
export function isRuntimeVersion(id: StarVersionId): id is StarVersion {
  return (id === "2.0" || id === "3.0" || id === "4.0" || id === "5.0" || id === "programming") && isVersionUnlocked(id);
}

/** Display label for a version id, e.g. "Star-AI 6.2". */
export function versionName(id: StarVersionId): string {
  return VERSION_CATALOG.find((v) => v.id === id)?.name ?? `Star-AI ${id}`;
}

