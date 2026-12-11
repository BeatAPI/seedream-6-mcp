export const SERVER_NAME = "beatapi-seedream-6-mcp";
export const SERVER_VERSION = "1.1.0";
export const DEFAULT_BASE_URL = 'https://api.beatapi.io';
export const DEFAULT_MODEL = "seedream-5.5";
export const MODEL_ENDPOINT = "/v1/images/tasks";
export const LIVE_PAGE_URL = "https://beatapi.io/seedream-5-5-api";

export const MODEL_SPECS = {
  "displayName": "Seedream 6",
  "status": "watchlist",
  "watchlistNote": "ByteDance has not published a public Seedream 6.0 API yet. This repository does not fabricate Seedream 6 specs or pricing: it ships production-tested integrations targeting BeatAPI’s live **Seedream 5.5** (`seedream-5.5`) and **Seedream 5.5 Beta** (`seedream-5.5-beta`) endpoints today (from **$0.0149/img**, 25% off BytePlus list, with native transparent PNG layer decomposition), with a `BEATAPI_MODEL` override ready for Day-0 switching when Seedream 6 launches.",
  "maker": "ByteDance (Seedream)",
  "defaultModel": "seedream-5.5",
  "supportedLiveModels": [
    "seedream-5.5",
    "seedream-5.5-beta",
    "seedream-5-pro",
    "seedream-5-lite"
  ],
  "endpoint": "POST /v1/images/tasks",
  "pollEndpoint": "GET /v1/tasks/{task_id}",
  "uploadEndpoint": "POST /v1/files",
  "resolutions": [
    "1K",
    "1.5K",
    "2K"
  ],
  "aspectRatios": [
    "auto",
    "1:1",
    "4:3",
    "3:4",
    "16:9",
    "9:16",
    "2:3",
    "3:2",
    "21:9"
  ],
  "maxReferenceImages": 10,
  "pricingSummary": "Live Seedream 5.5 on BeatAPI: 1K/1.5K $0.0149/img · 2K $0.0264/img (25% off BytePlus); Beta 1K $0.017 · 2K $0.025 (10 free refs) · 3K $0.06",
  "pricingTable": [
    {
      "tier": "1K / 1.5K (seedream-5.5)",
      "rate": 0.0149,
      "note": "25% off BytePlus $0.02 list; same rate per layer with layers=true"
    },
    {
      "tier": "2K (seedream-5.5)",
      "rate": 0.0264,
      "note": "25% off BytePlus $0.035 list; +per-ref charge on standard"
    },
    {
      "tier": "1K (seedream-5.5-beta)",
      "rate": 0.017,
      "note": "Up to 10 reference images included at $0 extra"
    },
    {
      "tier": "1.5K / 2K (seedream-5.5-beta)",
      "rate": 0.025,
      "note": "Up to 10 reference images included at $0 extra (vs $0.115 BytePlus)"
    },
    {
      "tier": "3K (seedream-5.5-beta)",
      "rate": 0.06,
      "note": "High-res 3K with up to 10 free reference images"
    }
  ],
  "livePageUrl": "https://beatapi.io/seedream-5-5-api",
  "modelsDirectoryUrl": "https://beatapi.io/models",
  "apiKeysUrl": "https://beatapi.io/dashboard/apikeys"
} as const;

export function resolveBaseUrl(override?: string): string {
  return (override ?? process.env.BEATAPI_BASE_URL ?? DEFAULT_BASE_URL).trim().replace(/\/+$/, '');
}

export function resolveApiKey(override?: string): string | undefined {
  const val = (override ?? process.env.BEATAPI_API_KEY ?? '').trim();
  return val.length > 0 ? val : undefined;
}

export function resolveModel(explicit?: string): string {
  const val = (explicit ?? process.env.BEATAPI_MODEL ?? DEFAULT_MODEL).trim();
  return val.length > 0 ? val : DEFAULT_MODEL;
}
