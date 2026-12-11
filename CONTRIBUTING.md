# Contributing to BeatAPI/seedream-6-mcp

Thank you for helping improve **BeatAPI/seedream-6-mcp**!

## Development Guidelines

1. **Follow the live BeatAPI OpenAPI contract:** all generation routes target `https://api.beatapi.io` with `Authorization: Bearer <BEATAPI_API_KEY>` and `Idempotency-Key` headers on `POST` requests.
2. **Never commit secrets or real API keys:** use `.env` (gitignored) or environment variables for live testing.
3. **Keep zero/minimal dependencies:** avoid adding heavy third-party HTTP libraries when stdlib `fetch` or `urllib.request` works cleanly.
4. **Run the full test suite before opening a PR:** every pull request runs `.github/workflows/ci.yml` automatically.

## Reporting Issues

Open an issue at [github.com/BeatAPI/seedream-6-mcp/issues](https://github.com/BeatAPI/seedream-6-mcp/issues) with:
- Your runtime version (Node.js / Python / ComfyUI / n8n)
- Redacted request payload (never include your API key)
- The BeatAPI `task_id` or HTTP status code returned
