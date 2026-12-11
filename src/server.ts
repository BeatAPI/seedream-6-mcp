import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { BeatApiClient, BeatApiError, type BeatApiTask, extractOutputUrl } from './client.js';
import { LIVE_PAGE_URL, MODEL_SPECS, SERVER_NAME, SERVER_VERSION, resolveModel } from './config.js';

const httpsUrl = z.string().url().startsWith('https://');
const resolutionEnum = z.enum(["1K","1.5K","2K"] as [string, ...string[]]).default("2K");
const ratioEnum = z.enum(["auto","1:1","4:3","3:4","16:9","9:16","2:3","3:2","21:9"] as [string, ...string[]]).default("1:1");




function okJson(data: unknown) {
  return { content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }] };
}

function errJson(err: unknown) {
  if (err instanceof BeatApiError) {
    return { isError: true, content: [{ type: 'text' as const, text: JSON.stringify({ error: err.message, status_code: err.statusCode, error_code: err.errorCode, docs: LIVE_PAGE_URL }, null, 2) }] };
  }
  return { isError: true, content: [{ type: 'text' as const, text: JSON.stringify({ error: err instanceof Error ? err.message : String(err) }, null, 2) }] };
}

function summarize(task: BeatApiTask) {
  return {
    task_id: task.id,
    status: task.status,
    stage: task.stage,
    model: task.model,
    image_url: extractOutputUrl(task),
    poll_after_seconds: task.poll_after_seconds ?? 4,
    usage: task.usage,
    error: task.error ?? (task.error_message ? { code: task.error_code, message: task.error_message } : null),
  };
}

async function submit(client: BeatApiClient, payload: Record<string, unknown>, wait: boolean, timeout: number) {
  const created = await client.createTask(payload);
  if (!wait) {
    return okJson({ ...summarize(created), next_step: `Call seedream6_get_task with task_id="${created.id}".` });
  }
  return okJson(summarize(await client.pollUntilDone(created.id, timeout)));
}

export function createMcpServer(options?: { apiKey?: string; baseUrl?: string; localUploads?: boolean }): McpServer {
  const client = new BeatApiClient(options);
  const server = new McpServer({ name: SERVER_NAME, version: SERVER_VERSION });

  server.resource('seedream-6-specs', 'seedream-6://specs', async (uri) => ({
    contents: [{ uri: uri.href, mimeType: 'application/json', text: JSON.stringify(MODEL_SPECS, null, 2) }],
  }));

  server.tool(
    'seedream6_generate_image',
    'Generate a 1K–4K image from text via BeatAPI (Seedream 6 · default model seedream-5.5).',
    {
      prompt: z.string().min(1).max(5000),
      model: z.string().optional().describe('Optional BeatAPI model ID override (defaults to seedream-5.5; also supports seedream-5.5-beta, seedream-5-pro, seedream-5-lite).'),
      resolution: resolutionEnum,
      aspect_ratio: ratioEnum.optional(),
      
      
      
      callback_url: httpsUrl.optional(),
      wait_until_done: z.boolean().default(true),
      timeout_seconds: z.number().int().min(15).max(600).default(180),
    },
    async (args) => {
      try {
        const isGif = false;
        const payload: Record<string, unknown> = {
          model: resolveModel(args.model),
          prompt: args.prompt,
          
          
          ...(isGif ? {} : {
            resolution: args.resolution,
            aspect_ratio: args.aspect_ratio ?? "1:1",
          }),
          ...(args.callback_url ? { callback_url: args.callback_url } : {}),
        };
        return await submit(client, payload, args.wait_until_done, args.timeout_seconds);
      } catch (e) { return errJson(e); }
    },
  );

  server.tool(
    'seedream6_edit_image',
    'Edit, decompose into transparent layers, or remix 1 to 10 reference images via BeatAPI (seedream-5.5).',
    {
      prompt: z.string().min(1).max(5000),
      images: z.array(httpsUrl).min(1).max(10).describe('1 to 10 public HTTPS PNG/JPEG/WebP reference image URLs.'),
      
      layers: z.boolean().optional().describe('Set true to split one image into an opaque background and transparent PNG foreground layers (omit aspect_ratio when true).'),
      max_layers: z.number().int().min(2).max(30).optional().describe('Maximum number of layers when layers=true (2-30).'),
      model: z.string().optional(),
      resolution: resolutionEnum,
      aspect_ratio: ratioEnum,
      
      
      callback_url: httpsUrl.optional(),
      wait_until_done: z.boolean().default(true),
      timeout_seconds: z.number().int().min(15).max(600).default(180),
    },
    async (args) => {
      try {
        const isLayers = args.layers === true;
        return await submit(client, {
          model: resolveModel(args.model),
          prompt: args.prompt,
          images: args.images,
          
          ...(isLayers ? { layers: true, ...(args.max_layers !== undefined ? { max_layers: args.max_layers } : {}) } : { aspect_ratio: args.aspect_ratio }),
          resolution: args.resolution,
          
          
          ...(args.callback_url ? { callback_url: args.callback_url } : {}),
        }, args.wait_until_done, args.timeout_seconds);
      } catch (e) { return errJson(e); }
    },
  );

  server.tool(
    'seedream6_get_task',
    'Check BeatAPI image task status and retrieve the output URL by task_id.',
    {
      task_id: z.string().min(1),
      wait_until_done: z.boolean().default(false),
      timeout_seconds: z.number().int().min(15).max(600).default(180),
    },
    async (args) => {
      try {
        const task = args.wait_until_done ? await client.pollUntilDone(args.task_id, args.timeout_seconds) : await client.getTask(args.task_id);
        return okJson(summarize(task));
      } catch (e) { return errJson(e); }
    },
  );

  if (options?.localUploads !== false) {
    server.tool(
      'seedream6_upload_file',
      'Upload a local PNG/JPEG/WebP image (≤50 MB) to BeatAPI POST /v1/files and return a public HTTPS URL.',
      { file_path: z.string().min(1) },
      async (args) => {
        try { return okJson(await client.uploadFile(args.file_path)); } catch (e) { return errJson(e); }
      },
    );
  }

  server.tool(
    'seedream6_pricing_and_specs',
    'Inspect Seedream 6 watchlist specs, live BeatAPI models (seedream-5.5, seedream-5.5-beta, seedream-5-pro, seedream-5-lite), and pricing. Works without an API key.',
    {},
    async () => okJson(MODEL_SPECS),
  );

  return server;
}
