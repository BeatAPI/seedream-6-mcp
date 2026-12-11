# Changelog

All notable changes to **BeatAPI/seedream-6-mcp** are documented in this file.

## [1.2.0] - 2026-12-08

### Updated
- Linked directly to BeatAPI's newly launched **[Nano Banana 3.0 API page](https://beatapi.io/seedream-5-5-api)** and deep-dive release guide **[What Is Seedream 5.5? Capabilities, Layer Decomposition & Benchmarks](https://beatapi.io/blog/what-is-seedream-5-5)**.
- Added verified `@google/genai` 3.8.0 & `google-genai` 3.8.0 capability matrix (512–8K & custom pixel sizes, native `TRANSPARENT` PNG, layered `SVG_LAYERING`, batch `UPSCALE`, and `BASE_IMAGE` + `MASK` edits).
- Refreshed hero SVG banner and GitHub repository homepage/topics.

## [1.1.0] - 2026-12-08

### Added
- Custom vector hero banner (`assets/banner.svg`) and model-specific production Prompt & Workflow Cookbook.
- Community standards suite (`CHANGELOG.md`, `CONTRIBUTING.md`, `SECURITY.md`).
- Cursor plugin manifest (`.cursor-plugin/plugin.json`) and expanded tool/troubleshooting documentation.

## [1.0.0] - 2026-12-08

### Added
- Initial release integrating **Seedream 6.0 / Seedream 6** (default live BeatAPI route `seedream-5.5`) against `POST https://api.beatapi.io/v1/images/tasks`, `GET /v1/tasks/{task_id}`, and `POST /v1/files`.
- Automated GitHub Actions CI (`.github/workflows/ci.yml`) validating build and test suite on every push.
