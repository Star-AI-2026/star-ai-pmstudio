/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_STAR_AI_EDITION?: "full" | "lite" | "liteplus";
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
