import { LOCAL_AI_MODEL, type LocalAIProgress } from "./model";

type Role = "system" | "user" | "assistant";
export type LocalAIMessage = { role: Role; content: string };

type EngineChunk = {
  choices?: Array<{ delta?: { content?: string } }>;
};

type WebLLMEngine = {
  chat: {
    completions: {
      create: (options: {
        messages: LocalAIMessage[];
        stream: true;
        temperature?: number;
        max_tokens?: number;
      }) => Promise<AsyncIterable<EngineChunk>>;
    };
  };
  interruptGenerate?: () => void;
  unload?: () => Promise<void>;
};

type WebLLMModelRecord = {
  model_id: string;
  model?: string;
  model_lib?: string;
  [key: string]: unknown;
};

type WebLLMModule = {
  prebuiltAppConfig: {
    model_list: WebLLMModelRecord[];
    [key: string]: unknown;
  };
  CreateMLCEngine: (
    modelId: string,
    options?: {
      appConfig?: WebLLMModule["prebuiltAppConfig"];
      initProgressCallback?: (progress: LocalAIProgress) => void;
    },
  ) => Promise<WebLLMEngine>;
};

const WEBLLM_CDN = "https://esm.sh/@mlc-ai/web-llm@0.2.84";

let modulePromise: Promise<WebLLMModule> | null = null;
let enginePromise: Promise<WebLLMEngine> | null = null;
let activeEngine: WebLLMEngine | null = null;

function getWebGPU() {
  if (typeof navigator === "undefined") return null;
  return (navigator as Navigator & {
    gpu?: {
      requestAdapter: () => Promise<{
        features?: { has: (feature: string) => boolean };
      } | null>;
    };
  }).gpu ?? null;
}

async function loadWebLLM(): Promise<WebLLMModule> {
  if (!modulePromise) {
    // Load the runtime only when a user explicitly starts local AI.
    modulePromise = import(/* @vite-ignore */ WEBLLM_CDN) as Promise<WebLLMModule>;
  }
  return modulePromise;
}

async function chooseModel(webllm: WebLLMModule): Promise<string> {
  const available = new Set(webllm.prebuiltAppConfig.model_list.map((item) => item.model_id));
  const gpu = getWebGPU();
  if (!gpu) throw new Error("WEBGPU_NOT_SUPPORTED");

  const adapter = await gpu.requestAdapter();
  if (!adapter) throw new Error("WEBGPU_ADAPTER_UNAVAILABLE");

  const preferred = adapter.features?.has("shader-f16")
    ? LOCAL_AI_MODEL.id
    : LOCAL_AI_MODEL.fallbackId;

  if (available.has(preferred)) return preferred;

  const fallback = preferred === LOCAL_AI_MODEL.id
    ? LOCAL_AI_MODEL.fallbackId
    : LOCAL_AI_MODEL.id;

  if (available.has(fallback)) return fallback;
  throw new Error("LOCAL_MODEL_NOT_AVAILABLE");
}

function isDesktopRuntime(): boolean {
  return typeof navigator !== "undefined" && /Electron/i.test(navigator.userAgent);
}

function getModelAppConfig(webllm: WebLLMModule, modelId: string) {
  if (!isDesktopRuntime()) return webllm.prebuiltAppConfig;

  const modelFolder = modelId === LOCAL_AI_MODEL.id ? "q4f16" : "q4f32";
  const localModelUrl = new URL(
    import.meta.env.BASE_URL + "local-ai-models/" + modelFolder + "/",
    window.location.origin,
  ).toString();

  // Desktop releases serve both quantized variants from a persistent per-user model folder.
  // Keep the upstream model library URL from WebLLM's prebuilt record; internet
  // is intentionally required by Star-AI while Local AI is enabled.
  return {
    ...webllm.prebuiltAppConfig,
    model_list: webllm.prebuiltAppConfig.model_list.map((record) =>
      record.model_id === modelId ? { ...record, model: localModelUrl } : record,
    ),
  };
}

/**
 * Initializes the local model once per page session.
 * Windows desktop releases use model weights stored outside the executable so Delta updates preserve them.
 * Browser users outside the desktop app use the upstream WebLLM model host.
 */
export async function initializeLocalAI(
  onProgress?: (progress: LocalAIProgress) => void,
): Promise<void> {
  if (activeEngine) return;
  if (enginePromise) {
    await enginePromise;
    return;
  }

  enginePromise = (async () => {
    const webllm = await loadWebLLM();
    const modelId = await chooseModel(webllm);
    const engine = await webllm.CreateMLCEngine(modelId, {
      appConfig: getModelAppConfig(webllm, modelId),
      ...(onProgress ? { initProgressCallback: onProgress } : {}),
    });
    activeEngine = engine;
    return engine;
  })();

  try {
    await enginePromise;
  } catch (error) {
    enginePromise = null;
    activeEngine = null;
    throw error;
  }
}

/**
 * Streams a response from Qwen directly on the current device.
 * No prompt or conversation content is sent to a Star-AI server.
 */
export async function streamLocalAI(
  messages: LocalAIMessage[],
  onToken: (token: string) => void,
  options?: {
    signal?: AbortSignal;
    temperature?: number;
    maxTokens?: number;
  },
): Promise<void> {
  if (!activeEngine) await initializeLocalAI();

  const engine = activeEngine;
  if (!engine) throw new Error("LOCAL_ENGINE_NOT_READY");

  if (options?.signal?.aborted) throw new DOMException("Aborted", "AbortError");

  const abortGeneration = () => engine.interruptGenerate?.();
  options?.signal?.addEventListener("abort", abortGeneration, { once: true });

  try {
    const stream = await engine.chat.completions.create({
      messages,
      stream: true,
      temperature: options?.temperature ?? LOCAL_AI_MODEL.temperature,
      max_tokens: options?.maxTokens ?? LOCAL_AI_MODEL.maxTokens,
    });

    for await (const chunk of stream) {
      if (options?.signal?.aborted) {
        abortGeneration();
        throw new DOMException("Aborted", "AbortError");
      }
      const token = chunk.choices?.[0]?.delta?.content;
      if (token) onToken(token);
    }
  } finally {
    options?.signal?.removeEventListener("abort", abortGeneration);
  }
}

/** Releases GPU resources when the user explicitly leaves local-AI mode. */
export async function disposeLocalAI(): Promise<void> {
  const engine = activeEngine;
  activeEngine = null;
  enginePromise = null;
  if (engine?.unload) await engine.unload();
}

export function isLocalAIReady(): boolean {
  return activeEngine !== null;
}

export function isLocalAISupported(): boolean {
  return getWebGPU() !== null;
}
