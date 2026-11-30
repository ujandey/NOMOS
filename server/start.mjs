import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { resolve, extname, relative, isAbsolute, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { missionMiddleware } from './mission.mjs';

// --- Logging --------------------------------------------------------------- //
// Structured one-line JSON emitted to stdout so any log aggregator can parse it.
export function log(level, event, detail = {}) {
  process.stdout.write(JSON.stringify({ ts: new Date().toISOString(), level, event, ...detail }) + '\n');
}
// Catch-all for bugs that escape every try/catch. We log then exit so the
// process manager (Docker, systemd, etc.) can restart with a clean state.
process.on('uncaughtException', err => {
  log('error', 'uncaught_exception', { message: err.message, stack: err.stack });
  process.exit(1);
});
process.on('unhandledRejection', (reason) => {
  const message = reason instanceof Error ? reason.message : String(reason);
  log('error', 'unhandled_rejection', { message });
  process.exit(1);
});

const root = fileURLToPath(new URL('../dist/', import.meta.url));
const envFile = fileURLToPath(new URL('../.env', import.meta.url));
if (existsSync(envFile)) process.loadEnvFile(envFile);
if (!existsSync(resolve(root, 'index.html'))) throw new Error('Build NOMOS with npm run build before starting.');
const mime = new Map(Object.entries({
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2', '.woff': 'font/woff',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json',
}));

/** Same policy as public/_headers, which static hosts apply to the built files. */
export const SECURITY_HEADERS = {
  'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; font-src 'self'; " +
    "connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'X-Frame-Options': 'DENY',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Resource-Policy': 'same-origin',
};
// Vite fingerprints everything under /assets, so those files never change at a given URL.
const cachePolicy = location => location.startsWith('assets' + sep) ? 'public, max-age=31536000, immutable' : 'no-cache';

const host = process.env.NOMOS_HOST || '127.0.0.1';
const mission = missionMiddleware({ ...process.env, NOMOS_HOST: host });
const port = Number(process.env.PORT || 4173);

// Per-socket idle timeout. Prevents stalled clients from holding file streams
// open indefinitely. The 30 s window is generous enough for all legitimate requests
// and applies to static files as well as the API endpoint.
const SOCKET_IDLE_MS = 30_000;

const server = createServer((request, response) => {
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) response.setHeader(name, value);
  void mission(request, response, () => {
    try {
      if (request.method !== 'GET' && request.method !== 'HEAD') {
        response.writeHead(405, { Allow: 'GET, HEAD' }).end();
        return;
      }
      const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
      const file = resolve(root, pathname === '/' ? 'index.html' : '.' + pathname);
      const location = relative(root, file);
      if (location === '..' || location.startsWith('..' + sep) || isAbsolute(location) || !existsSync(file) || !statSync(file).isFile()) {
        response.writeHead(404, { 'Cache-Control': 'no-store' }).end('Not found');
        return;
      }
      response.writeHead(200, { 'Content-Type': mime.get(extname(file)) || 'application/octet-stream', 'Cache-Control': cachePolicy(location) });
      if (request.method === 'HEAD') response.end();
      else createReadStream(file).on('error', () => response.destroy()).pipe(response);
    } catch {
      response.writeHead(400).end('Invalid request');
    }
  });
});

// Apply idle timeout to every new connection.
server.on('connection', socket => socket.setTimeout(SOCKET_IDLE_MS));

server.listen(port, host, () => {
  log('info', 'server_started', { host, port });
  log('info', mission.config.enabled ? 'llm_enabled' : 'llm_disabled', mission.config.enabled
    ? { perMinute: mission.config.perMinute, perDay: mission.config.perDay }
    : { reason: mission.config.reason });
});

// Graceful shutdown: stop accepting connections and let in-flight requests finish.
function shutdown(signal) {
  log('info', 'shutdown', { signal });
  server.close(() => {
    log('info', 'server_stopped');
    process.exit(0);
  });
  // Hard-kill after 10 s if something stalls.
  setTimeout(() => {
    log('warn', 'shutdown_forced');
    process.exit(1);
  }, 10_000).unref();
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
