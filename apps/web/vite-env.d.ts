/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SERVER_URL: string;
  readonly VITE_ADMIN_USERNAME?: string;
  readonly VITE_ADMIN_PASSWORD?: string;
  readonly VITE_MEMBER_USERNAME?: string;
  readonly VITE_MEMBER_PASSWORD?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
