# Star-AI Local Engine

First local inference milestone for Star-AI, using Qwen2.5-0.5B-Instruct and WebLLM.

## Files

- `model.ts`: pinned model ID, quantization and generation defaults.
- `engine.ts`: lazy WebLLM loader, WebGPU model selection, streaming and cleanup.

## Runtime behavior

1. The runtime is loaded only after the user explicitly starts local AI.
2. The browser checks WebGPU and selects the f16 or f32 prebuilt model variant.
3. WebLLM downloads the quantized model weights on first use and manages its browser cache.
4. Prompts and generated tokens stay in the browser; this module does not call the Star-AI chat API.
5. Subsequent initializations reuse the engine for the current page session.

## Requirements and limitations

- A WebGPU-capable browser and compatible graphics driver are required.
- The first model download is roughly 1 GB; exact size depends on the selected quantization.
- This is a text-only prototype. Image understanding, file analysis, web search, and cross-device conversation sync are not implemented by this engine.
- Qwen2.5-0.5B is a small starter model. It is not expected to match the quality of the existing cloud models.
- This module is not wired into the main chat flow yet. The next integration step is a user-selectable Local AI provider with explicit capability and fallback states.

## License

Qwen2.5-0.5B-Instruct is distributed under the Apache-2.0 license by its publisher. WebLLM is an Apache-2.0 project. Verify upstream model/runtime notices before redistributing bundled artifacts.
