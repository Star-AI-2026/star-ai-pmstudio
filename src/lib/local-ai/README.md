# Star-AI Local Engine

First local inference milestone for Star-AI, using Qwen2.5-0.5B-Instruct and WebLLM.

## Files

- `model.ts`: pinned model ID, quantization and generation defaults.
- `engine.ts`: lazy WebLLM loader, WebGPU model selection, streaming and cleanup.

## Runtime behavior

1. Local AI is an explicit option in the chat composer and is off by default.
2. Before each Local AI request, Star-AI checks browser connectivity and reaches the model runtime host; without internet, generation is blocked with a connection message.
3. The app checks WebGPU and selects the f16 or f32 model variant.
4. Windows full Setup stores both model variants in a persistent per-user folder outside Star-AI.exe. The one-time migration release temporarily retains the legacy bundled copy so the new app can migrate existing users' models to that folder on first launch. Every later release excludes model weights from the executable; Delta updates patch only the application and leave the persistent folder untouched. Browser users outside the desktop app still load model weights from the upstream model host.
5. Prompts and generated tokens stay in the browser; local text generation does not call the Star-AI chat API.

## Requirements and limitations

- A WebGPU-capable browser and compatible graphics driver are required.
- The full Windows Setup includes both Qwen model variants (about 580 MB combined before installer compression). Routine Delta updates exclude model weights and contain only executable changes.
- Local AI currently supports text-only prompts. Attachments, image generation, downloadable file generation, and Web Search are not connected to the local engine; Web Search must be switched off while Local AI is selected.
- The existing online Star-AI provider and its Web Search behavior remain available when Local AI is switched off.
- Qwen2.5-0.5B is a small starter model. It is not expected to match the quality of the existing cloud models.
- The local provider is connected to the main chat flow, but a production build and runtime test on WebGPU-capable devices are still required.

## License

Qwen2.5-0.5B-Instruct is distributed under the Apache-2.0 license by its publisher. WebLLM is an Apache-2.0 project. Verify upstream model/runtime notices before redistributing bundled artifacts.
