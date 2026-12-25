import {test} from 'node:test';
import assert from 'node:assert/strict';
import {runtime,clientAddress} from '../server/runtime.mjs';
import {server} from '../server/http.mjs';
import {readFileSync} from 'node:fs';

test('local defaults, Railway port and proxy boundary',()=>{
 const env={RAILWAY_PROJECT_ID:'project',RAILWAY_SERVICE_ID:'service',PORT:'4567'};
 assert.deepEqual(runtime(env),{host:'0.0.0.0',port:4567,railway:true});
 assert.equal(runtime({PORT:'8080'}).host,'127.0.0.1');
 assert.throws(()=>runtime({...env,PORT:'0'}));
 const req={headers:{'x-real-ip':'192.0.2.1','x-forwarded-proto':'https'},socket:{remoteAddress:'127.0.0.1'}};
 assert.equal(clientAddress(req,false),'127.0.0.1');
 assert.equal(clientAddress(req,true),'192.0.2.1');
 req.headers['x-real-ip']='unexpected';
 assert.equal(clientAddress(req,true),'127.0.0.1');
});
test('Railway liveness requires no secret or DB round trip',async t=>{
 const spec=JSON.parse(readFileSync('railway.json','utf8'));
 const app=server({});
 await new Promise(ok=>app.listen(0,'127.0.0.1',ok));
 t.after(()=>app.close());
 const res=await fetch('http://127.0.0.1:'+app.address().port+spec.deploy.healthcheckPath);
 assert.equal(res.status,200);
 assert.deepEqual(await res.json(),{ok:true});
});
test('public entry advertises the same title and icons before login', async t => {
  const app = server({});
  await new Promise(ok => app.listen(0, '127.0.0.1', ok));
  t.after(() => app.close());
  const get = path => fetch('http://127.0.0.1:' + app.address().port + path);
  const entry = await get('/');
  assert.match(entry.headers.get('content-security-policy'), /manifest-src 'self'/);
  const html = await entry.text();
  assert.match(html, /<title>월간 가계부<\/title>/);
  for (const path of ['/ledger-tab.png','/apple-touch-icon-180x180.png','/site.webmanifest']) {
    assert.ok(html.includes('href="' + path + '"'));
  }
  const manifest = await (await get('/site.webmanifest')).json();
  assert.equal(manifest.short_name, '월간 가계부');
  for (const [path, type] of [['/favicon.ico','image/x-icon'], ['/favicon.svg','image/svg+xml']]) {
    const response = await get(path);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('content-type'), type);
  }
  for (const {src, sizes} of [...manifest.icons,
    {src:'/ledger-tab.png',sizes:'48x48'},
    {src:'/favicon-32.png',sizes:'32x32'}, {src:'/favicon-48.png',sizes:'48x48'},
    {src:'/apple-touch-icon.png',sizes:'180x180'}, {src:'/apple-touch-icon-180x180.png',sizes:'180x180'}
  ]) {
    const response = await get(src);
    assert.equal(response.headers.get('content-type'), 'image/png');
    const bytes = Buffer.from(await response.arrayBuffer());
    assert.equal(bytes.readUInt32BE(16) + 'x' + bytes.readUInt32BE(20), sizes);
  }
});
test('sharing exposes only the public homepage and a static preview without login', async t => {
  const origin = 'https://budget.example';
  const app = server({origin});
  await new Promise(ok => app.listen(0,'127.0.0.1',ok));
  t.after(()=>app.close());
  const base = 'http://127.0.0.1:' + app.address().port;
  for (const path of ['/', '/?book', '/?account', '/share', '/share/', '/share?from=example']) {
    const response = await fetch(base + path, {redirect:'error'});
    assert.equal(response.status, 200);
    const html = await response.text();
    const canonical = path.startsWith('/share') ? '/share' : '/';
    assert.ok(html.includes('property="og:url" content="' + origin + canonical + '"'));
    assert.ok(!html.includes('from=example'));
    assert.ok(html.includes('href="/ledger-tab.png"'));
    assert.ok(html.includes('property="og:image" content="' + origin + '/share-ledger.jpg"'));
    assert.ok(html.includes('property="og:description" content="이번 달, 어디에 얼마나 썼을까요?"'));
    assert.ok(!html.includes('{{PUBLIC_ORIGIN}}'));
  }
  const image = await fetch(base + '/share-ledger.jpg');
  assert.equal(image.headers.get('content-type'),'image/jpeg');
  assert.deepEqual(Buffer.from(await image.arrayBuffer()),readFileSync('server/public/share-ledger.jpg'));
});

test('shared entry is self-contained and identical with unrelated cookies, APIs bypass edge', async t => {
  const {createHash} = await import('node:crypto');
  const app = server({origin:'https://budget.example'});
  await new Promise(ok => app.listen(0,'127.0.0.1',ok));
  t.after(() => app.close());
  const origin = 'http://127.0.0.1:' + app.address().port;
  for (const path of ['/', '/share', '/share/']) {
    const from = async cookie => {
      const r = await fetch(origin + path, {headers:{Cookie:'__Host-ledger=' + cookie}});
      assert.equal(r.status, 200);
      assert.equal(r.headers.get('cache-control'), 'public, max-age=0, s-maxage=86400');
      assert.equal(r.headers.get('set-cookie'), null);
      const html = await r.text();
      const csp = r.headers.get('content-security-policy');
      assert(!html.includes(cookie) && !html.includes('{{ENTRY_'));
      assert(!csp.includes('unsafe-inline'));
      for (const [, source] of [html.match(/<script type="module">([\s\S]*?)<\/script>/),
        html.match(/<style>([\s\S]*?)<\/style>/)]) {
        assert(csp.includes("'sha256-" + createHash('sha256').update(source).digest('base64') + "'"));
      }
      return html;
    };
    assert.equal(await from('fictional-customer-a'), await from('fictional-customer-b'));
  }
  for (const path of ['/health','/frame','/api/book','/api/session','/api/book.css','/share?user=test','/?book','/?account']) {
    const r = await fetch(origin + path);
    assert.equal(r.headers.get('cache-control'), 'no-store', path);
    await r.arrayBuffer();
  }
  assert.equal(JSON.parse(readFileSync('railway.json','utf8')).deploy.startCommand,'node server/start.mjs');
});
