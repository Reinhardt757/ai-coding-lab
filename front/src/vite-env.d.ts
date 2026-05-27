/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_DAILY_API_BASE?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
