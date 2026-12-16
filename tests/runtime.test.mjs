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
