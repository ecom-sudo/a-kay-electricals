const siteverifyUrl = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin');
    if (!env.SITE_ORIGIN || origin !== env.SITE_ORIGIN) return new Response(null, { status: 403 });
    const headers = { 'Access-Control-Allow-Origin': origin, 'Cache-Control': 'no-store', Vary: 'Origin' };
    const respond = (status) => new Response(null, { status, headers });
    if (request.method !== 'POST') return respond(405);
    if (!env.TURNSTILE_SECRET_KEY) return respond(503);
    if (Number(request.headers.get('Content-Length')) > 2048) return respond(413);
    const token = await request.text();
    if (!token || token.length > 2048) return respond(400);

    try {
      const result = await fetch(siteverifyUrl, {
        method: 'POST',
        body: new URLSearchParams({ secret: env.TURNSTILE_SECRET_KEY, response: token }),
        signal: AbortSignal.timeout(5000),
      });
      if (!result.ok) return respond(502);
      const challenge = await result.json();
      const valid = challenge.success && challenge.action === 'enquiry'
        && challenge.hostname === new URL(env.SITE_ORIGIN).hostname;
      return respond(valid ? 204 : 403);
    } catch {
      return respond(502);
    }
  },
};
