// Emirati Hokm — the UAE game server. Runs the same game server as Cloudflare (worker/index.js) under workerd,
// and keeps it on the latest version from GitHub (tables are saved on disk, so players just reconnect, as on Cloudflare).
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import crypto from 'node:crypto';
const RAW = 'https://raw.githubusercontent.com/themajod/emirati-hokm/main/';
const DIR = '/app', DATA = '/data';
const env = k => String(process.env[k] || '').replace(/[\\"]/g, '');
let child = null, sum = '';
const log = (...a) => console.log(new Date().toISOString(), ...a);
async function get(path) { const r = await fetch(RAW + path + '?t=' + Date.now(), { cache: 'no-store' }); if (!r.ok) throw new Error(path + ' ' + r.status); return r.text(); }
function writeConfig() {
  fs.writeFileSync(DIR + '/config.capnp', `using Workerd = import "/workerd/workerd.capnp";
const config :Workerd.Config = (
  services = [
    (name = "main", worker = .w),
    (name = "disk", disk = (path = "${DATA}", writable = true)),
    (name = "internet", network = (allow = ["public"], tlsOptions = (trustBrowserCas = true))),
  ],
  sockets = [ (name = "http", address = "0.0.0.0:8787", http = (), service = "main") ],
);
const w :Workerd.Worker = (
  modules = [ (name = "worker.js", esModule = embed "worker.js") ],
  compatibilityDate = "2026-10-01",
  durableObjectNamespaces = [ (className = "HokmTable", uniqueKey = "hokm-tables", enableSql = true) ],
  durableObjectStorage = (localDisk = "disk"),
  globalOutbound = "internet",
  bindings = [
    (name = "TABLES", durableObjectNamespace = "HokmTable"),
    (name = "REMOTE_HUB", text = "${env('HUB') || 'https://emiratihokm.app'}"),
    (name = "REGION_URL", text = "${env('REGION_URL')}"),
    (name = "REGION_KEY", text = "${env('REGION_KEY')}"),
  ],
);
`);
}
function start() {
  child = spawn('workerd', ['serve', DIR + '/config.capnp', '--experimental'], { stdio: 'inherit' });
  child.on('exit', code => { log('server stopped', code); child = null; setTimeout(() => { if (!child) start(); }, 2000); });
}
async function update(first) {
  try {
    const code = await get('worker/index.js'), s = crypto.createHash('sha256').update(code).digest('hex');
    if (s === sum) return;
    fs.writeFileSync(DIR + '/worker.js', code); sum = s; writeConfig();
    log(first ? 'starting' : 'updating', s.slice(0, 8));
    if (child) child.kill('SIGTERM'); else start();
  } catch (e) { log('update check failed:', e.message); if (first && fs.existsSync(DIR + '/worker.js')) { writeConfig(); start(); } }
}
fs.mkdirSync(DATA, { recursive: true });
// the certificates the server needs for secure connections (in case the system has none)
try { const ca = '/etc/ssl/certs/ca-certificates.crt'; if (!fs.existsSync(ca) || !fs.statSync(ca).size) { fs.mkdirSync('/etc/ssl/certs', { recursive: true }); fs.writeFileSync(ca, (await import('node:tls')).rootCertificates.join('\n') + '\n'); log('wrote certificates'); } } catch (e) { log('certificates:', e.message); }
process.env.SSL_CERT_FILE = '/etc/ssl/certs/ca-certificates.crt';
await update(true);
if (!child && !fs.existsSync(DIR + '/worker.js')) { log('could not download the game; retrying'); }
setInterval(() => update(false), 60000);
