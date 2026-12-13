const DEFAULT_API_BASE_URL = "/api";

declare global {
    interface ImportMetaEnv {
        readonly VITE_API_BASE_URL?: string;
    }

    interface ImportMeta {
        readonly env: ImportMetaEnv;
    }
}

export const API_BASE_URL = (
    import.meta.env.VITE_API_BASE_URL || DEFAULT_API_BASE_URL
).replace(/\/+$/, "");
