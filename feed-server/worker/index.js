// Passes requests to the feed API on the home server, through the tunnel.
// Redirects are handed back to the browser untouched (sign-in relies on them).

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    // The host here only sets the Host header; the VPC service decides where it goes.
    const target = `http://api${url.pathname}${url.search}`;

    const headers = new Headers(request.headers);
    // The visitor's real address, for rate limits. Always overwritten here,
    // so a visitor can't fake it.
    headers.set("x-feed-client-ip", request.headers.get("cf-connecting-ip") ?? "");
    headers.set("x-forwarded-proto", "https");
    headers.set("x-forwarded-host", url.host);

    try {
      return await env.FEED_API.fetch(target, {
        method: request.method,
        headers,
        body: ["GET", "HEAD"].includes(request.method) ? undefined : request.body,
        redirect: "manual",
      });
    } catch (e) {
      console.error("feed api unreachable:", e?.message);
      return Response.json(
        { error: "The feed server is offline right now." },
        { status: 503, headers: corsFor(request) },
      );
    }
  },
};

// So the site can read the 503 message too.
function corsFor(request) {
  const origin = request.headers.get("origin");
  return origin ? { "Access-Control-Allow-Origin": origin, Vary: "Origin" } : {};
}
