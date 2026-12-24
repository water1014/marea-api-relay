# MAREA API Relay

Cloudflare Worker reverse proxy for OpenAI-compatible APIs.

## Configure variables in Cloudflare Worker > Settings > Variables and Secrets

- RELAY_TOKEN: add as a Secret. Use a long random value.
- UPSTREAMS: add as Text, with JSON such as:

```json
{
  "openai": "https://api.openai.com/v1",
  "deepseek": "https://api.deepseek.com/v1",
  "opencode": "https://opencode.ai/inference/go/openai/v1"
}
```

These upstream URLs are examples. Verify each provider's current API base URL and account access.

## App Base URL

For apps that cannot add a custom header, use the path-token format. Replace TOKEN with your RELAY_TOKEN:

- OpenAI: https://YOUR-WORKER.workers.dev/v1/TOKEN/openai
- DeepSeek: https://YOUR-WORKER.workers.dev/v1/TOKEN/deepseek
- OpenCode: https://YOUR-WORKER.workers.dev/v1/TOKEN/opencode

Keep the real provider API key in the app's API Key field. Authorization is forwarded to the selected upstream.

Alternatively, use /v1/PROVIDER with the X-Relay-Token header.

## Deploy

Connect this repo to the existing Worker with Cloudflare Workers Builds. Root directory: /. Build command: blank. Deploy command: npx wrangler deploy.

The name in wrangler.toml must match the existing Cloudflare Worker name. Never commit API keys or RELAY_TOKEN here.
