import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const port = Number(process.env.PORT || 8080);
const appVersion = process.env.APP_VERSION || "1.0.0";
const ordersApiUrl = (process.env.ORDERS_API_URL || "http://localhost:8000").replace(/\/$/, "");
const publicDir = join(fileURLToPath(new URL(".", import.meta.url)), "public");

const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
};

function json(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(body),
  });
  res.end(body);
}

function log(level, message, extra = {}) {
  console.log(
    JSON.stringify({
      timestamp: new Date().toISOString(),
      level,
      service: "storefront-web",
      message,
      app_version: appVersion,
      ...extra,
    })
  );
}

async function proxyOrdersApi(req, res) {
  const started = performance.now();
  const targetPath = req.url.replace(/^\/api-proxy/, "/api");
  const chunks = [];

  for await (const chunk of req) {
    chunks.push(chunk);
  }

  const body = chunks.length > 0 ? Buffer.concat(chunks) : undefined;

  try {
    const upstream = await fetch(`${ordersApiUrl}${targetPath}`, {
      method: req.method,
      headers: {
        "content-type": req.headers["content-type"] || "application/json",
        "x-demo-caller": "storefront-web",
      },
      body: req.method === "GET" || req.method === "HEAD" ? undefined : body,
    });

    const text = await upstream.text();
    res.writeHead(upstream.status, {
      "content-type": upstream.headers.get("content-type") || "application/json; charset=utf-8",
      "x-upstream-status": String(upstream.status),
    });
    res.end(text);

    log("INFO", "proxied orders-api request", {
      event: "api_proxy",
      method: req.method,
      target_path: targetPath,
      upstream_status: upstream.status,
      duration_ms: Math.round((performance.now() - started) * 100) / 100,
    });
  } catch (error) {
    log("ERROR", "orders-api proxy failed", {
      event: "api_proxy_error",
      method: req.method,
      target_path: targetPath,
      error: error instanceof Error ? error.message : String(error),
      duration_ms: Math.round((performance.now() - started) * 100) / 100,
    });
    json(res, 502, {
      error: "orders_api_unreachable",
      message: "storefront-web could not reach orders-api",
      ordersApiUrl,
    });
  }
}

async function serveStatic(req, res) {
  const pathOnly = req.url.split("?")[0];
  const requestedPath = pathOnly === "/" ? "/index.html" : pathOnly;
  const safePath = normalize(requestedPath).replace(/^(\.\.[/\\])+/, "");
  const filePath = join(publicDir, safePath);
  const extension = extname(filePath);

  try {
    const file = await readFile(filePath);
    res.writeHead(200, { "content-type": contentTypes[extension] || "application/octet-stream" });
    res.end(file);
  } catch {
    json(res, 404, { error: "not_found" });
  }
}

const server = createServer(async (req, res) => {
  if (!req.url) {
    json(res, 400, { error: "missing_url" });
    return;
  }

  if (req.url === "/healthz") {
    json(res, 200, { status: "ok", service: "storefront-web", appVersion });
    return;
  }

  if (req.url === "/readyz") {
    try {
      const upstream = await fetch(`${ordersApiUrl}/readyz`, { signal: AbortSignal.timeout(1500) });
      json(res, upstream.ok ? 200 : 503, {
        status: upstream.ok ? "ready" : "degraded",
        service: "storefront-web",
        appVersion,
        ordersApiStatus: upstream.status,
      });
    } catch {
      json(res, 503, { status: "degraded", service: "storefront-web", appVersion });
    }
    return;
  }

  if (req.url === "/config") {
    json(res, 200, {
      appVersion,
      ordersApiUrl: "internal service call via storefront-web",
      proxyBasePath: "/api-proxy/orders",
    });
    return;
  }

  if (req.url.startsWith("/api-proxy/orders")) {
    await proxyOrdersApi(req, res);
    return;
  }

  await serveStatic(req, res);
});

server.listen(port, "0.0.0.0", () => {
  log("INFO", "storefront-web started", {
    event: "startup",
    port,
    orders_api_url: ordersApiUrl,
  });
});
