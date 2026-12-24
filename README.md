# MAREA API Relay

Cloudflare Worker reverse proxy for OpenAI-compatible APIs.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/water1014/marea-api-relay)

点击上方 **Deploy to Cloudflare**，授权 GitHub 和 Cloudflare 后即可从本仓库创建 Worker。首次部署后，再按下面步骤添加密钥。

## Cloudflare 配置

进入新建的 Worker → **Settings → Variables and Secrets**，添加：

- `RELAY_TOKEN`：类型选择 **Secret**，设置一串足够长的随机密码。客户端通过 URL 路径携带它。
- `UPSTREAMS`：类型选择 **Text**，内容示例：

```json
{
  "openai": "https://api.openai.com/v1",
  "deepseek": "https://api.deepseek.com/v1",
  "opencode": "https://opencode.ai/inference/go/openai/v1"
}
```

上游地址仅为示例，请按服务商当前文档确认地址及账号权限。不要把真实上游 API Key 或 `RELAY_TOKEN` 提交到 GitHub。

## 客户端填写方式

把 `YOUR-WORKER` 替换为部署后 Cloudflare 给出的 Worker 域名，把 `TOKEN` 替换为你设置的 `RELAY_TOKEN`：

- OpenAI：`https://YOUR-WORKER.workers.dev/v1/TOKEN/openai`
- DeepSeek：`https://YOUR-WORKER.workers.dev/v1/TOKEN/deepseek`
- OpenCode：`https://YOUR-WORKER.workers.dev/v1/TOKEN/opencode`

客户端 API Key 填对应服务商自己的 API Key。中转服务只负责转发，不会替你提供上游额度。

## 手机授权跳回首页时

如果 Cloudflare 的 GitHub 授权在手机浏览器中反复跳回首页，可尝试暂时关闭 VPN、在浏览器中先登录 GitHub，再重新点部署按钮；也可以改用桌面浏览器完成首次授权。部署按钮本身不能绕过 GitHub/Cloudflare 的授权流程。

## 本地部署

连接本仓库到 Cloudflare Workers Builds。Root directory 使用仓库根目录，Build command 留空，Deploy command 使用 `npx wrangler deploy`。
