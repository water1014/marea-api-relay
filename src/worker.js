export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Authorization, Content-Type, X-Relay-Token",
      "Access-Control-Max-Age": "86400"
    };
    const json = (data, status = 200) => new Response(JSON.stringify(data), {
      status, headers: { ...cors, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
    });
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });

    const url = new URL(request.url);
    const parts = url.pathname.split("/").filter(Boolean);
    if (parts[0] !== "v1" || parts.length < 2) {
      return json({ error: "Use /v1/{provider}/... or /v1/{relay-token}/{provider}/..." }, 404);
    }
    if (!env.RELAY_TOKEN) return json({ error: "RELAY_TOKEN is not configured" }, 500);

    let providerIndex = 1;
    if (request.headers.get("X-Relay-Token") !== env.RELAY_TOKEN) {
      if (parts.length < 3 || parts[1] !== env.RELAY_TOKEN) return json({ error: "Unauthorized" }, 401);
      providerIndex = 2;
    }
    const provider = parts[providerIndex];
    const suffix = parts.slice(providerIndex + 1).join("/");
    const apiPath = suffix ? "/" + suffix : "/";
    let upstreams;
    try { upstreams = JSON.parse(env.UPSTREAMS || "{}"); }
    catch { return json({ error: "UPSTREAMS must be valid JSON" }, 500); }

    const base = upstreams[provider];
    if (typeof base !== "string") return json({ error: "Unknown provider", provider, available: Object.keys(upstreams) }, 404);

    let target;
    try {
      const baseUrl = new URL(base);
      if (baseUrl.protocol !== "https:" || baseUrl.username || baseUrl.password) {
        return json({ error: "Upstream must be HTTPS and contain no embedded credentials" }, 400);
      }
      target = new URL(baseUrl.pathname.replace(/\/+$/, "") + apiPath, baseUrl.origin);
      target.search = url.search;
    } catch { return json({ error: "Invalid upstream URL" }, 500); }

    const headers = new Headers(request.headers);
    headers.delete("X-Relay-Token");
    headers.delete("Host");
    headers.delete("Content-Length");
    headers.delete("CF-Connecting-IP");
    const init = { method: request.method, headers, redirect: "manual" };
    if (request.method !== "GET" && request.method !== "HEAD") init.body = request.body;

    try {
      const upstream = await fetch(target.toString(), init);
      const responseHeaders = new Headers(upstream.headers);
      for (const [key, value] of Object.entries(cors)) responseHeaders.set(key, value);
      responseHeaders.set("Cache-Control", "no-store");
      return new Response(upstream.body, { status: upstream.status, statusText: upstream.statusText, headers: responseHeaders });
    } catch (error) {
      return json({ error: "Upstream request failed", message: error instanceof Error ? error.message : String(error) }, 502);
    }
  }
};