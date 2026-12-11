<p align="center">
  <img src="assets/banner.svg" alt="Seedream 6.0 / Seedream 6 MCP Server by BeatAPI" width="100%" />
</p>

# Seedream 6.0 / Seedream 6 API MCP Server — Claude, Cursor & Windsurf (by BeatAPI)

[![CI](https://github.com/BeatAPI/seedream-6-mcp/actions/workflows/ci.yml/badge.svg)](https://github.com/BeatAPI/seedream-6-mcp/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/BeatAPI/seedream-6-mcp?style=flat-square&color=1258ff)](https://github.com/BeatAPI/seedream-6-mcp/releases)
[![Powered by BeatAPI](https://img.shields.io/badge/Powered%20by-BeatAPI-1258ff?style=flat-square)](https://beatapi.io/seedream-5-5-api)
[![MCP Compatible](https://img.shields.io/badge/MCP-1.0%20Compatible-22c55e?style=flat-square)](https://modelcontextprotocol.io)
[![Official MCP Registry](https://img.shields.io/badge/Official%20MCP%20Registry-Listed-6366f1?style=flat-square)](https://registry.modelcontextprotocol.io/v0/servers?search=io.github.BeatAPI%2Fseedream-6-mcp)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](LICENSE)

**[Connect to Hosted MCP](https://beatapi.io/mcp)** in any Streamable HTTP client with a private Bearer credential, or run this local MCP server for model-specific tools and offline pricing inspection. [Client setup guide](https://docs.beatapi.io/integrations/mcp)

> **Watchlist Notice:** ByteDance has not published a public Seedream 6.0 API yet. This repository does not fabricate Seedream 6 specs or pricing: it ships production-tested integrations targeting BeatAPI’s live **Seedream 5.5** (`seedream-5.5`) and **Seedream 5.5 Beta** (`seedream-5.5-beta`) endpoints today (from **$0.0149/img**, 25% off BytePlus list, with native transparent PNG layer decomposition), with a `BEATAPI_MODEL` override ready for Day-0 switching when Seedream 6 launches.

Production-ready **TypeScript Model Context Protocol (MCP) server** for **Seedream 6.0 / Seedream 6** on BeatAPI (`POST /v1/images/tasks`, default model `seedream-5.5`). Supports both **stdio** (Claude Desktop, Claude Code, Cursor, Windsurf, Cline, Glama) and **Streamable HTTP** (`/mcp`) with built-in `Idempotency-Key` protection, local file uploads via `POST /v1/files`, and zero-key offline pricing inspection.

- **Model Page & Docs:** [beatapi.io/seedream-5-5-api](https://beatapi.io/seedream-5-5-api)
- **66+ Verified Prompt Gallery (EN/ZH/JA):** [beatapi.io/seedream-5-5-prompts](https://beatapi.io/seedream-5-5-prompts)
- **Official Launch & SDK 3.8.0 Guide:** [What Is Seedream 5.5? Capabilities, Layer Decomposition & Benchmarks](https://beatapi.io/blog/what-is-seedream-5-5)
- **All BeatAPI Models:** [beatapi.io/models](https://beatapi.io/models)
- **Get a BeatAPI API Key:** [beatapi.io/dashboard/apikeys](https://beatapi.io/dashboard/apikeys)

## Architecture

```mermaid
flowchart LR
  A["Claude / Cursor / Windsurf / Cline"] --> B["BeatAPI Seedream 6 MCP Server"]
  B -->|"Optional local media"| C["POST /v1/files"]
  C -->|"Public HTTPS URL"| B
  B -->|"Idempotency-Key + model=seedream-5.5"| D["POST /v1/images/tasks"]
  D -->|"task_id"| E["Poll GET /v1/tasks/{id} or Webhook"]
  E -->|"succeeded"| F["PNG / JPEG Image URL + Usage Receipt"]
  E -->|"failed / moderated"| G["100% Automatic Refund"]
```

## Why Use BeatAPI for Seedream 6?

| Capability | BeatAPI (`seedream-5.5`) | Typical Third-Party Wrappers |
| --- | --- | --- |
| **Verified Pay-As-You-Go Rates** | 1K / 1.5K (seedream-5.5): **$0.0149**/img · 2K (seedream-5.5): **$0.0264**/img · 1K (seedream-5.5-beta): **$0.017**/img | Often marked up or bundled into expiring credits |
| **Pricing Benchmark** | BytePlus official list: $0.02 (1K/1.5K) and $0.035 (2K) — BeatAPI saves 25% on standard & makes 10 refs free on Beta | Opaque credit multipliers |
| **Failed / Moderated Jobs** | **100% automatic refund** to balance | Frequently non-refundable |
| **Idempotency & Retries** | Native `Idempotency-Key` header prevents duplicate charges | Rare or manual |
| **Unified Multi-Model Gateway** | One Bearer key unlocks image, video, audio, and LLM routes on `api.beatapi.io` | Separate keys & schemas per vendor |
| **Zero-Code Day-0 Upgrade** | Override `BEATAPI_MODEL` when next-gen model ID ships | Hardcoded routes require rewrites |

## Verified Live BeatAPI Pricing

| Tier | BeatAPI Rate | Notes |
| --- | --- | --- |
| `1K / 1.5K (seedream-5.5)` | **$0.0149** / image | 25% off BytePlus $0.02 list; same rate per layer with layers=true |
| `2K (seedream-5.5)` | **$0.0264** / image | 25% off BytePlus $0.035 list; +per-ref charge on standard |
| `1K (seedream-5.5-beta)` | **$0.017** / image | Up to 10 reference images included at $0 extra |
| `1.5K / 2K (seedream-5.5-beta)` | **$0.025** / image | Up to 10 reference images included at $0 extra (vs $0.115 BytePlus) |
| `3K (seedream-5.5-beta)` | **$0.06** / image | High-res 3K with up to 10 free reference images |

Failed or moderation-blocked jobs are refunded automatically on BeatAPI. Pay-as-you-go with one Bearer API key across all video, image, audio, and LLM endpoints.

## Available MCP Tools & Resources

| Tool | BeatAPI Endpoint | Description |
| --- | --- | --- |
| `seedream6_generate_image` | `POST /v1/images/tasks` | Generate 1K, 2K, or 4K PNG/JPEG images from text across 11 aspect ratios. |
| `seedream6_edit_image` | `POST /v1/images/tasks` | Edit, relight, or remix 1 to 10 reference images in 1K–4K resolution. |
| `seedream6_get_task` | `GET /v1/tasks/{task_id}` | Fetch task status, usage receipt, and final image URL (optional `wait_until_done`). |
| `seedream6_upload_file` | `POST /v1/files` | Upload a local PNG/JPEG/WebP file (≤50 MB) and receive a public HTTPS URL. |
| `seedream6_pricing_and_specs` | *(offline, zero-key)* | Inspect live BeatAPI `seedream-5.5` specs, watchlist status, and verified per-image rates. |

- **MCP Resource:** `seedream-6://specs` — machine-readable JSON contract, live model list, and pricing tiers.

## Quick Start

### 1. Claude Desktop / Cursor / Windsurf / Cline (`mcp.json`)

```json
{
  "mcpServers": {
    "seedream-6": {
      "command": "npx",
      "args": ["-y", "github:BeatAPI/seedream-6-mcp"],
      "env": {
        "BEATAPI_API_KEY": "sk-your-beatapi-key"
      }
    }
  }
}
```

### 2. Claude Code CLI

```bash
claude mcp add seedream-6 -e BEATAPI_API_KEY=sk-your-beatapi-key -- npx -y github:BeatAPI/seedream-6-mcp
```

### 3. Run Locally from Source (stdio & Streamable HTTP)

```bash
git clone https://github.com/BeatAPI/seedream-6-mcp.git
cd seedream-6-mcp
npm install && npm test
BEATAPI_API_KEY=sk-your-key npm start            # stdio transport (default)
BEATAPI_API_KEY=sk-your-key npm run start:http   # Streamable HTTP at http://localhost:8000/mcp
```

### 4. Docker (stdio & HTTP)

```bash
docker build -t beatapi-seedream-6-mcp .

# Stdio mode (Claude Desktop / Glama inspection)
docker run --rm -i -e BEATAPI_API_KEY="$BEATAPI_API_KEY" beatapi-seedream-6-mcp

# Streamable HTTP mode (remote gateways)
docker run --rm -p 8000:8000 -e MCP_TRANSPORT=http -e BEATAPI_API_KEY="$BEATAPI_API_KEY" beatapi-seedream-6-mcp
```

## Example Agent Prompts

- *"Run `seedream6_pricing_and_specs` to compare 1K, 1.5K, 2K BeatAPI pricing before generating."*
- *"Generate a 2K 16:9 editorial product shot of matte titanium headphones on dark slate with `seedream6_generate_image`."*
- *"Upload `./product.png` and `./background.png` via `seedream6_upload_file`, then composite them with natural window shadows using `seedream6_edit_image`."*
- *"Split `https://example.com/poster.png` into background and transparent PNG foreground layers using `seedream6_edit_image` with `layers: true`."*

## Production Prompt & Workflow Cookbook (Seedream 5.5 / Seedream 6 Watchlist)

Live `seedream-5.5` and `seedream-5.5-beta` on BeatAPI deliver **25% lower pricing than BytePlus** plus native transparent PNG layer decomposition:

### Recipe 1: Multi-Reference E-Commerce Consistency (`seedream-5.5-beta`)
- Switch to `model: "seedream-5.5-beta"` when supplying 4–10 reference images — **all 10 reference images are $0 extra** (2K `$0.025/img` flat vs `$0.115` on BytePlus):
  > *"Editorial studio campaign shot combining the sneaker from image 1, the frosted glass plinth from image 2, and the warm architectural light of image 3, sharp stitching and natural ground shadow."*

### Recipe 2: Transparent PNG Layer Decomposition (`layers: true`)
- Pass 1 existing poster or product composite in `images` with `layers: true`, optional `max_layers: 8`, and **omit `aspect_ratio`** (`$0.0149` per layer at 1K/1.5K, `$0.0264` at 2K):
  > *"Separate the perfume bottle, metallic cap, typography headline, and marble studio backdrop into clean layers."*

### Recipe 3: High-Volume 1.5K Drafts Before 3K Hero Export
- Draft layouts on `seedream-5.5` at `1.5K` (**$0.0149/img**, identical to 1K), then switch to `seedream-5.5-beta` at `3K` (**$0.06/img**) for print-ready hero frames.

## Raw BeatAPI REST Equivalent

```bash
curl -sS -X POST "https://api.beatapi.io/v1/images/tasks" \
  -H "Authorization: Bearer $BEATAPI_API_KEY" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: $(uuidgen)" \
  -d '{
    "model": "seedream-5.5",
    "prompt": "Minimalist architectural studio photo of a cobalt glass decanter on travertine stone, morning sun.",
    "resolution": "2K",
    "aspect_ratio": "1:1"
  }'
```

## Configuration

| Environment Variable | Default | Purpose |
| --- | --- | --- |
| `BEATAPI_API_KEY` | *(required for generation)* | Bearer key from [beatapi.io/dashboard/apikeys](https://beatapi.io/dashboard/apikeys). `seedream6_pricing_and_specs` works with no key. |
| `BEATAPI_MODEL` | `seedream-5.5` | Runtime model override for Day-0 switching (live options: `seedream-5.5`, `seedream-5.5-beta`, `seedream-5-pro`, `seedream-5-lite`). |
| `BEATAPI_BASE_URL` | `https://api.beatapi.io` | BeatAPI gateway base URL. |
| `MCP_TRANSPORT` | `stdio` | Set to `http` (or pass `--http`) to serve Streamable HTTP MCP at `/mcp`. |
| `PORT` | `8000` | HTTP port when running in Streamable HTTP mode. |

## Live Gateway Contract & Practical Notes

- **Gateway Base URL:** `https://api.beatapi.io`
- **Create Task Endpoint:** `POST /v1/images/tasks`
- **Task Status Endpoint:** `GET /v1/tasks/{task_id}`
- **Media Upload Endpoint:** `POST /v1/files` (raw binary body + exact `Content-Type` + explicit `Content-Length`)
- **Default Live Model:** `seedream-5.5` (selectable live models: `seedream-5.5`, `seedream-5.5-beta`, `seedream-5-pro`, `seedream-5-lite`)
- Strict OpenAPI schema (`additionalProperties: false`): `seedream-5.5` does NOT accept `output_format` — send `resolution` (`1K`, `1.5K`, `2K`) and `aspect_ratio`.
- Set `layers: true` (with 1 input image in `images`, optional `max_layers` 2–30, omit `aspect_ratio`) to decompose a single image into an opaque background plus transparent PNG foreground layers.
- For multi-reference edits (up to 10 images), switching `BEATAPI_MODEL=seedream-5.5-beta` includes all 10 reference images for $0 extra and unlocks 3K output.
- Failed or moderated tasks are 100% automatically refunded to your BeatAPI USD balance.

## Troubleshooting & HTTP Status Codes

| HTTP Status | Meaning | How to Fix |
| --- | --- | --- |
| `401 Unauthorized` | Missing or invalid `BEATAPI_API_KEY` | Generate or rotate your Bearer key at [beatapi.io/dashboard/apikeys](https://beatapi.io/dashboard/apikeys). |
| `402 Payment Required` | Insufficient USD balance for selected tier | Top up your BeatAPI balance; failed jobs are refunded automatically. |
| `413 / 415` | Upload file exceeds size limit or unsupported MIME | Keep images/audio ≤ 50 MB and videos ≤ 100 MB; send raw bytes with exact `Content-Type` & `Content-Length`. |
| `422 Unprocessable Entity` | Parameter outside live model contract | Verify resolution, aspect ratio, duration, and reference counts against the live model spec. |
| `429 Too Many Requests` | Short-term burst rate limit hit | Respect `Retry-After` and reuse the same `Idempotency-Key` when retrying safely. |
| `status: "failed"` | Upstream render or safety check failed | Inspect `task.error.message`; BeatAPI automatically refunds failed tasks. |

## Frequently Asked Questions (FAQ)

### 1. Is Seedream 6.0 / Seedream 6 officially released yet?
No. ByteDance (Seedream) has not launched a confirmed public `seedream-6` API endpoint yet. Rather than shipping fake placeholders, this MCP server runs today against BeatAPI’s live **`seedream-5.5`** production route and lets you switch on Day 0 via `BEATAPI_MODEL`.

### 2. How much does it cost to run Seedream 6 via BeatAPI?
Live Seedream 5.5 on BeatAPI: 1K/1.5K $0.0149/img · 2K $0.0264/img (25% off BytePlus); Beta 1K $0.017 · 2K $0.025 (10 free refs) · 3K $0.06. There is no monthly seat subscription—you only pay for succeeded output images.

### 3. How do I switch models when a new Seedream 6 model ID launches?
Set `BEATAPI_MODEL=<new-model-id>` (or pass the `model` parameter directly in your MCP server). Because BeatAPI normalizes `POST /v1/images/tasks` and `GET /v1/tasks/{task_id}`, your integration keeps working without rewriting request or polling logic.

### 4. Does this support multi-image editing and 4K output?
Yes. Live `seedream-5.5` supports text-to-image and multi-image editing with up to **10 reference images** at **1K, 2K, and 4K** in PNG or JPEG format.

### 5. Do I get charged if a generation fails or hits content moderation?
No. BeatAPI automatically refunds 100% of the task charge when a job ends in `failed` or `canceled` status, and every `POST` request includes an `Idempotency-Key` to prevent duplicate billing on network retries.

### 6. Can I inspect pricing and specs before adding a BeatAPI API key?
Yes. The MCP server starts cleanly with no API key configured (passing Glama and local MCP inspection), and the read-only `seedream6_pricing_and_specs` tool works offline without credentials.

## Testing

```bash
npm test
```

Runs strict TypeScript compilation (`tsc`) plus an end-to-end stdio JSON-RPC integration test (`initialize`, `tools/list`, and zero-key `seedream6_pricing_and_specs`).

## Related BeatAPI Projects

- **Live BeatAPI Model Page & Playground:** [beatapi.io/seedream-5-5-api](https://beatapi.io/seedream-5-5-api)
- **Seedream 5.5 Prompts Gallery:** [beatapi.io/seedream-5-5-prompts](https://beatapi.io/seedream-5-5-prompts)
- **BeatAPI/awesome-seedream-5-5-prompts:** [github.com/BeatAPI/awesome-seedream-5-5-prompts](https://github.com/BeatAPI/awesome-seedream-5-5-prompts)
- **Seedream 5.5 API Pricing:** [beatapi.io/blog/seedream-5-5-api-pricing](https://beatapi.io/blog/seedream-5-5-api-pricing)
- **Seedream 5.5 vs GPT Image 2.6:** [beatapi.io/blog/seedream-5-5-vs-gpt-image-2-6](https://beatapi.io/blog/seedream-5-5-vs-gpt-image-2-6)
- **ComfyUI Custom Nodes:** [BeatAPI/seedream-6-comfyui](https://github.com/BeatAPI/seedream-6-comfyui)
- **n8n Community Node:** [BeatAPI/n8n-nodes-seedream-6](https://github.com/BeatAPI/n8n-nodes-seedream-6)
- **Python / Node.js / cURL Starter Kit:** [BeatAPI/seedream-6-api](https://github.com/BeatAPI/seedream-6-api)
- **BeatAPI CLI & Agent Skill:** [BeatAPI/beatapi-cli](https://github.com/BeatAPI/beatapi-cli) · [BeatAPI/beatapi-skill](https://github.com/BeatAPI/beatapi-skill)

## License

MIT — see [LICENSE](LICENSE).
