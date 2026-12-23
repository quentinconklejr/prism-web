// Runs the site's two form endpoints on Cloudflare. Everything else is a static
// file from dist/, served without touching this code (see wrangler.jsonc).
//
// The handlers in api/ read their settings from process.env, which Cloudflare
// fills from this Worker's variables and secrets.
import * as lead from '../api/lead.js';
import * as subscribe from '../api/subscribe.js';

const ROUTES = { '/api/lead': lead, '/api/subscribe': subscribe };

export default {
  async fetch(request) {
    const { pathname } = new URL(request.url);
    const route = ROUTES[pathname.replace(/\/$/, '')];
    if (!route) return Response.json({ error: 'not_found' }, { status: 404 });
    const method = request.method === 'HEAD' ? 'GET' : request.method;
    const handler = route[method];
    if (!handler) return Response.json({ error: 'method_not_allowed' }, { status: 405, headers: { Allow: 'GET, POST' } });
    return handler(request);
  },
};
