import { createHash } from 'node:crypto';
import { gzip, gzipSync } from 'node:zlib';
import { promisify } from 'node:util';
import { limit } from './packing.mjs';
const compress = promisify(gzip);
import { clientAddress } from './runtime.mjs';
import { book } from './book.mjs';
import { frame, policy, writerVersion } from './frame.mjs';
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { Rejected } from './accounts.mjs';
// Inline the same static artwork in both documents, with no extra client request.
const candyIcon = readFileSync(new URL('public/candy.svg', import.meta.url), 'utf8').trim();
function readPublic(name) {
  const file = readFileSync(new URL('public/' + name, import.meta.url));
  return name.endsWith('.html') ? file.toString().replace('{{CANDY_ICON}}', () => candyIcon) : file;
}
const assets = new Map(
  ['index.html', 'client.js', 'style.css'].map((name, i) => [
    i ? '/' + name : '/',
    {
      type: ['text/html', 'text/javascript', 'text/css'][i],
      body: readPublic(name),
    },
  ]),
);
for (const [name, type] of Object.entries({
  'share-ledger.jpg': 'image/jpeg',
  'favicon.ico': 'image/x-icon',
  'favicon.svg': 'image/svg+xml',
  'favicon-32.png': 'image/png',
  'favicon-48.png': 'image/png',
  'apple-touch-icon.png': 'image/png',
  'icon-192.png': 'image/png',
  'icon-512.png': 'image/png',
  'site.webmanifest': 'application/manifest+json',
})) {
  assets.set('/' + name, { type, body: readFileSync(new URL('public/' + name, import.meta.url)) });
}
// One explicit tab icon. Keep old URLs available for saved bookmarks.
assets.set('/ledger-tab.png', assets.get('/favicon-48.png'));
assets.set('/apple-touch-icon-180x180.png', assets.get('/apple-touch-icon.png'));
assets.set('/changes.mjs', {
  type: 'text/javascript',
  body: readFileSync(new URL('public/changes.mjs', import.meta.url)),
});
for (const name of [
  'month',
  'plan',
  'budget',
  'category',
  'expense',
  'saving',
  'list',
  'graph',
  'compare',
  'sync',
  'data',
  'account',
]) {
  assets.set('/guide/' + name + '.png', {
    type: 'image/png',
    body: readFileSync(new URL('public/guide/' + name + '.png', import.meta.url)),
  });
}
assets.set('/guide.js', {
  type: 'text/javascript',
  body: readFileSync(new URL('public/guide.js', import.meta.url)),
});
assets.set('/frame', { type: 'text/html', body: frame });
for (const name of ['gowun', 'round']) {
  const path = '/fonts/' + name + '.woff2';
  assets.set(path, { type: 'font/woff2', body: readFileSync(new URL('..' + path, import.meta.url)) });
}
// Compress shared templates once. No session or ledger content enters the asset cache.
for (const [path, file] of assets) {
  if (path !== '/' && file.type.startsWith('text/')) file.gzip = gzipSync(file.body);
}

// A single cache hit must be enough to draw the waiting screen and retry a read.
// Inline only these fixed public sources. Never interpolate request data or secrets.
const source = (path) => assets.get(path).body.toString().replaceAll('\r\n', '\n');
const style = source('/style.css');
const prepareImport = "import { prepare } from './changes.mjs';";
const client = source('/client.js');
if (!client.startsWith(prepareImport)) throw Error('Unexpected client entry');
const script = source('/changes.mjs') + '\n' + client.slice(prepareImport.length);
if (/<\/script/i.test(script) || /<\/style/i.test(style)) throw Error('Invalid inline source');
const digest = (text) => "'sha256-" + createHash('sha256').update(text).digest('base64') + "'";
const entryPolicy = "default-src 'none';script-src 'self' " + digest(script) +
  ";style-src 'self' " + digest(style) +
  ";font-src 'self';img-src 'self';manifest-src 'self';connect-src 'self';frame-src 'self';" +
  "form-action 'self';frame-ancestors 'none';base-uri 'none'";
const entryCache = 'public, max-age=0, s-maxage=86400';

const acceptsGzip = (req) => req.headers['accept-encoding']?.split(',').some((x) => x.trim() === 'gzip');
const cookie = '__Host-ledger';
const sessionCookie = (t, age) =>
  cookie +
  '=' +
  t +
  '; Secure; HttpOnly; SameSite=Strict; Path=/' +
  (age === null ? '' : '; Max-Age=' + age);
async function bodyOf(req, limit = 8192) {
  let size = 0;
  const bytes = [];
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) throw new Rejected(413);
    bytes.push(chunk);
  }
  let data;
  try {
    data = JSON.parse(Buffer.concat(bytes).toString());
  } catch {
    throw new Rejected();
  }
  if (!data || Array.isArray(data) || typeof data !== 'object') throw new Rejected();
  return data;
}
export function server({ service, origin, db, railway = false, personalRoom = false, social = false, roomClock = Date.now }) {
  // Resolve preview URLs once from server configuration, never from request headers.
  const publicOrigin = new URL(origin || 'http://localhost').origin;
  const villageOn=personalRoom && social;
  const roomFiles = new Map();
  // The public practice screen uses the same static artwork and UI, with no
  // account API. Reuse compressed buffers when the account features are on.
  const villageFiles = ['town.mjs','social.mjs','social.css'];
  for (const name of ['index.html','room.css','model.mjs','screen.mjs',...villageFiles,'practice.mjs']) {
    const body=readPublic('room/'+name);
    const file={body,gzip:gzipSync(body),
      type:name.endsWith('html')?'text/html':name.endsWith('css')?'text/css':'text/javascript'};
    roomFiles.set('/practice/'+name,file);
    if (personalRoom && name!=='practice.mjs' && (villageOn || !villageFiles.includes(name)))
      roomFiles.set('/room/'+name,file);
  }
  const entry = assets.get('/');
  const template = entry.body.toString().replaceAll('{{PUBLIC_ORIGIN}}', publicOrigin);
  function renderEntry(path) {
    const body = template.replace('{{PAGE_PATH}}', path)
      .replace('{{ENTRY_CSS}}', () => style)
      .replace('{{ENTRY_JS}}', () => script);
    return { type: entry.type, body, gzip: gzipSync(body) };
  }
  const homepage = renderEntry('/');
  const sharedEntry = renderEntry('/share');
  return createServer({ requestTimeout: 15000, headersTimeout: 10000 }, async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'none';script-src 'self';style-src 'self';font-src 'self';img-src 'self';manifest-src 'self';connect-src 'self';frame-src 'self';form-action 'self';frame-ancestors 'none';base-uri 'none'",
    );
    const reply = (status, data) => {
      res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(data));
    };
    try {
      if (req.method === 'GET' && req.url === '/api/book-version') return reply(200, { writerVersion });
      if (req.method === 'GET' && req.url === '/health') return reply(200, { ok: true });
      // No redirect. Link crawlers must see the share URL and description before JS runs.
      const path = req.url.split('?', 1)[0];
      const file = path === '/share' || path === '/share/' ? sharedEntry
        : ['/', '/?book', '/?account'].includes(req.url) ? homepage : assets.get(req.url) ?? roomFiles.get(req.url);
      if (file && (req.method === 'GET' || req.method === 'HEAD')) {
        if (file === homepage || file === sharedEntry) {
          res.setHeader('Content-Security-Policy', entryPolicy);
          // Query-bearing and unrecognised URLs retain the default no-store.
          if (['/', '/share', '/share/'].includes(req.url)) res.setHeader('Cache-Control', entryCache);
        }
        if(roomFiles.has(req.url))
          res.setHeader('Content-Security-Policy', "default-src 'none';script-src 'self';style-src 'self';font-src 'self';img-src 'self';frame-ancestors 'self';base-uri 'none';form-action 'none'");
        if (req.url === '/frame')
          res.setHeader('Content-Security-Policy', policy + ";frame-ancestors 'self'");
        if (!file.gzip) {
          const scope = req.url === '/share-ledger.jpg' ? 'public' : 'private';
          res.writeHead(200, { 'Content-Type': file.type, 'Cache-Control': scope + ', max-age=86400' });
          return res.end(file.body);
        }
        const zipped = acceptsGzip(req);
        res.setHeader('Vary', 'Accept-Encoding');
        if (zipped) res.setHeader('Content-Encoding', 'gzip');
        res.writeHead(200, { 'Content-Type': file.type + '; charset=utf-8' });
        return res.end(zipped ? file.gzip : file.body);
      }
      const t = (req.headers.cookie || '')
        .split(/;\s*/)
        .find((x) => x.startsWith(cookie + '='))
        ?.slice(cookie.length + 1);
      if (req.method === 'GET' && req.url === '/api/book') {
        const data = await book(db, t);
        if(personalRoom) {
          data.personalRoom=true;
          try { data.activity=await (await import('./room.mjs')).bookActivity(db,t,roomClock); }
          catch { /* Calendar availability must never block access to the book. */ }
        }
        if(villageOn) data.village=true;
        const { uid, nickname, welcomed, backup_at, joined_at, expires_at, admin } = await service.session(t);
        // Stable across sessions without persisting a login name or session binding.
        const viewKey = createHash('sha256').update('ledger-view-v1:' + uid).digest('hex');
        Object.assign(data, { viewKey, nickname, welcomed, backup_at, joined_at, expires_at, admin });
        res.setHeader('Vary', 'Accept-Encoding');
        if (data.body && acceptsGzip(req)) {
          const compressed = await compress(JSON.stringify(data));
          res.writeHead(200, {
            'Content-Type': 'application/json; charset=utf-8',
            'Content-Encoding': 'gzip',
          });
          return res.end(compressed);
        }
        return reply(200, data);
      }
      if (req.method === 'GET' && req.url === '/api/session') {
        const { username, nickname } = await service.session(t);
        return reply(200, { username, nickname });
      }
      if (
        req.method !== 'POST' ||
        req.headers.origin !== origin ||
        req.headers['content-type']?.split(';')[0] !== 'application/json'
      )
        throw new Rejected(403);
      if (req.url === '/api/book') {
        await service.session(t);
        await service.throttle('book', t, 120);
        // Legacy clients only understand 409 as a non-retryable write conflict.
        // This guard covers full saves, partial writes and explicit restores.
        const writer = req.headers['x-ledger-writer'];
        if (writer !== writerVersion) throw new Rejected(writer ? 412 : 409);
        const write=await bodyOf(req,limit);
        if(personalRoom && write.restore===true)
          return reply(200,await (await import('./room.mjs')).restoreBook(db,t,write,roomClock));
        const saved = await book(db, t, write);
        if (personalRoom) {
          try {
            const awards = await (await import('./room.mjs')).savedDays(db,t,write,saved.revision,roomClock,
              villageOn?(await import('./village.mjs')).participate:null);
            Object.assign(saved, awards);
          } catch { /* The next room read reconciles from the authoritative book. */ }
        }
        return reply(200, saved);
      }
      const data = await bodyOf(req);
      if (req.url === '/api/village') {
        if (!villageOn) throw new Rejected(404);
        await service.session(t);
        await service.throttle('village', t, 90);
        if(data.action==='request')await service.throttle('friend-code',t,12);
        return reply(200,await (await import('./village.mjs')).village(db,t,data,roomClock,service.friendCode));
      }
      if (req.url === '/api/room') {
        if (!personalRoom) throw new Rejected(404);
        await service.session(t);
        await service.throttle('room', t, 120);
        return reply(200, await (await import('./room.mjs')).personalRoom(db, t, data, roomClock,villageOn?await import("./village.mjs"):null));
      }
      await service.throttle('ip', clientAddress(req, railway), 80);
      switch (req.url) {
        case '/api/admin/summary':
        case '/api/admin/members':
        case '/api/admin/registration':
          return reply(200, await service.admin(t, req.url.split('/').pop(), data));
        case '/api/available':
          return reply(200, await service.available(data.username));
        case '/api/signup':
          await service.throttle('signup', clientAddress(req, railway), 12);
          return reply(201, await service.signup(data));
        case '/api/login': {
          const session = await service.login(data);
          await service.logout(t);
          res.setHeader('Set-Cookie', sessionCookie(session, data.keep === true ? 2592000 : null));
          break;
        }
        case '/api/logout':
          await service.logout(t);
          res.setHeader('Set-Cookie', sessionCookie('', 0));
          break;
        case '/api/backup':
          return reply(200, await service.edit(t, 'backup', data));
        case '/api/welcome':
        case '/api/nickname':
        case '/api/password':
        case '/api/logout-all':
          await service.edit(t, req.url.slice(5), data);
          if (req.url === '/api/logout-all') res.setHeader('Set-Cookie', sessionCookie('', 0));
          break;
        default:
          throw new Rejected(404);
      }
      reply(200, { ok: true });
    } catch (error) {
      const status = error instanceof Rejected ? error.status : 503;
      if (status === 503) console.error('Service unavailable');
      reply(status, { ok: false });
    }
  });
}
