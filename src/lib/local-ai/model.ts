/**
 * Star-AI local model configuration.
 *
 * Qwen runs on the user's device through WebLLM/WebGPU.
 * Windows full Setup installs both quantized variants into persistent user data; Delta updates preserve them.
 */
export const LOCAL_AI_MODEL = {
  id: "Qwen2.5-0.5B-Instruct-q4f16_1-MLC",
  fallbackId: "Qwen2.5-0.5B-Instruct-q4f32_1-MLC",
  name: "Qwen2.5-0.5B-Instruct",
  runtime: "WebLLM",
  quantization: "4-bit",
  contextWindow: 2048,
  maxTokens: 512,
  temperature: 0.7,
} as const;

export type LocalAIProgress = {
  progress: number;
  text: string;
};

export type LocalAIStatus =
  | "idle"
  | "checking"
  | "downloading"
  | "ready"
  | "generating"
  | "error";
