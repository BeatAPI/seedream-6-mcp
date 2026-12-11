import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { MODEL_ENDPOINT, resolveApiKey, resolveBaseUrl } from './config.js';

export interface BeatApiTask {
  id: string;
  status: string;
  stage?: string;
  model?: string;
  poll_after_seconds?: number;
  output?: { url?: string; media?: Array<{ url?: string }>; [k: string]: unknown } | null;
  usage?: Record<string, unknown>;
  error?: { code?: string; message?: string; retryable?: boolean } | null;
  error_code?: string | null;
  error_message?: string | null;
  [k: string]: unknown;
}

const MIME_BY_EXT: Record<string, { mime: string; maxBytes: number }> = {
  '.png': { mime: 'image/png', maxBytes: 50 * 1024 * 1024 },
  '.jpg': { mime: 'image/jpeg', maxBytes: 50 * 1024 * 1024 },
  '.jpeg': { mime: 'image/jpeg', maxBytes: 50 * 1024 * 1024 },
  '.webp': { mime: 'image/webp', maxBytes: 50 * 1024 * 1024 },
  '.mp3': { mime: 'audio/mpeg', maxBytes: 50 * 1024 * 1024 },
  '.wav': { mime: 'audio/wav', maxBytes: 50 * 1024 * 1024 },
  '.aac': { mime: 'audio/aac', maxBytes: 50 * 1024 * 1024 },
  '.m4a': { mime: 'audio/mp4', maxBytes: 50 * 1024 * 1024 },
  '.mp4': { mime: 'video/mp4', maxBytes: 100 * 1024 * 1024 },
  '.mov': { mime: 'video/quicktime', maxBytes: 100 * 1024 * 1024 },
};

export class BeatApiError extends Error {
  constructor(message: string, public readonly statusCode?: number, public readonly errorCode?: string) {
    super(message);
    this.name = 'BeatApiError';
  }
}

export class BeatApiClient {
  private readonly baseUrl: string;
  private readonly apiKeyOverride?: string;

  constructor(options?: { apiKey?: string; baseUrl?: string }) {
    this.apiKeyOverride = options?.apiKey;
    this.baseUrl = resolveBaseUrl(options?.baseUrl);
  }

  private requireKey(): string {
    const key = resolveApiKey(this.apiKeyOverride);
    if (!key) {
      throw new BeatApiError(
        'BEATAPI_API_KEY is not set. Generate a Bearer key at https://beatapi.io/dashboard/apikeys and set BEATAPI_API_KEY in your MCP server env.',
        401,
        'missing_api_key',
      );
    }
    return key;
  }

  private async requestJson<T>(method: 'GET' | 'POST', endpoint: string, body?: unknown, headers?: Record<string, string>): Promise<T> {
    const key = this.requireKey();
    const res = await fetch(`${this.baseUrl}${endpoint}`, {
      method,
      headers: {
        Authorization: `Bearer ${key}`,
        'User-Agent': 'beatapi-mcp/1.0.0',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const text = await res.text();
    let parsed: Record<string, unknown> = {};
    try {
      parsed = text ? (JSON.parse(text) as Record<string, unknown>) : {};
    } catch {
      parsed = { raw: text.slice(0, 500) };
    }
    if (!res.ok) {
      const errObj = (parsed.error ?? parsed) as Record<string, unknown>;
      throw new BeatApiError(
        (typeof errObj.message === 'string' && errObj.message) || `BeatAPI HTTP ${res.status}`,
        res.status,
        typeof errObj.code === 'string' ? errObj.code : undefined,
      );
    }
    return parsed as T;
  }

  async createTask(payload: Record<string, unknown>): Promise<BeatApiTask> {
    const res = await this.requestJson<{ data: BeatApiTask }>('POST', MODEL_ENDPOINT, payload, {
      'Idempotency-Key': crypto.randomUUID(),
    });
    return res.data;
  }

  async getTask(taskId: string): Promise<BeatApiTask> {
    const res = await this.requestJson<{ data: BeatApiTask }>('GET', `/v1/tasks/${encodeURIComponent(taskId.trim())}`);
    return res.data;
  }

  async pollUntilDone(taskId: string, timeoutSeconds = 600): Promise<BeatApiTask> {
    const deadline = Date.now() + Math.max(15, Math.min(1800, timeoutSeconds)) * 1000;
    let latest = await this.getTask(taskId);
    while (latest.status !== 'succeeded' && latest.status !== 'failed' && latest.status !== 'canceled') {
      if (Date.now() >= deadline) {
        return { ...latest, poll_timed_out: true };
      }
      const waitSec = Math.max(4, Math.min(20, Number(latest.poll_after_seconds) || 6));
      await new Promise((r) => setTimeout(r, waitSec * 1000));
      latest = await this.getTask(taskId);
    }
    return latest;
  }

  async uploadFile(filePath: string): Promise<Record<string, unknown>> {
    const key = this.requireKey();
    const resolved = path.resolve(filePath);
    const ext = path.extname(resolved).toLowerCase();
    const spec = MIME_BY_EXT[ext];
    if (!spec) {
      throw new BeatApiError(`Unsupported extension "${ext}". Allowed: ${Object.keys(MIME_BY_EXT).join(', ')}`, 400, 'unsupported_file_type');
    }
    const bytes = await fs.readFile(resolved);
    if (bytes.byteLength === 0 || bytes.byteLength > spec.maxBytes) {
      throw new BeatApiError('File is empty or exceeds BeatAPI size limit.', 400, 'invalid_file_size');
    }
    const res = await fetch(`${this.baseUrl}/v1/files`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${key}`,
        'Content-Type': spec.mime,
        'Content-Length': String(bytes.byteLength),
        'User-Agent': 'beatapi-mcp/1.0.0',
      },
      body: bytes,
    });
    const parsed = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) {
      const errObj = (parsed.error ?? parsed) as Record<string, unknown>;
      throw new BeatApiError(
        (typeof errObj.message === 'string' && errObj.message) || `Upload failed HTTP ${res.status}`,
        res.status,
      );
    }
    return (parsed.data ?? parsed) as Record<string, unknown>;
  }
}

export function extractOutputUrl(task: BeatApiTask): string | null {
  if (!task.output) return null;
  if (typeof task.output.url === 'string' && task.output.url) return task.output.url;
  if (Array.isArray(task.output.media)) {
    const hit = task.output.media.find((x) => typeof x?.url === 'string' && x.url);
    if (hit?.url) return hit.url;
  }
  return null;
}
