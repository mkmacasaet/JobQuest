/**
 * Cloudflare Pages Function: /api/gas
 *
 * Proxies Live Mode requests to your private Google Apps Script Web App URL
 * while verifying X-App-Pin against env.APP_PIN.
 * - Eliminates the "created by a Google Apps Script user" banner
 * - Hides script.google.com from the address bar, source, and DevTools Network tab
 * - Prevents CORS preflight issues
 */
export async function onRequest(context) {
  const { request, env } = context;

  const expectedPin = env.APP_PIN;
  const gasUrl = env.GAS_WEB_APP_URL;

  if (!expectedPin || !gasUrl) {
    return jsonResponse({ ok: false, error: "Server environment variables (APP_PIN / GAS_WEB_APP_URL) are not configured" }, 500);
  }

  const providedPin = request.headers.get("X-App-Pin") || "";
  if (providedPin !== expectedPin) {
    return jsonResponse({ ok: false, error: "Invalid or missing PIN" }, 401);
  }

  const incomingUrl = new URL(request.url);
  const targetUrl = new URL(gasUrl);
  incomingUrl.searchParams.forEach((value, key) => {
    targetUrl.searchParams.set(key, value);
  });

  const init = {
    method: request.method,
    redirect: "follow",
  };

  if (request.method !== "GET" && request.method !== "HEAD") {
    init.headers = { "Content-Type": "text/plain;charset=utf-8" };
    init.body = await request.text();
  }

  const gasRes = await fetch(targetUrl.toString(), init);
  const text = await gasRes.text();

  return new Response(text, {
    status: gasRes.status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    },
  });
}

function jsonResponse(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    },
  });
}
