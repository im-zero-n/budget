// Ephemeral local test harness. Secrets never appear on a browser-accessible endpoint.
import {createInterface} from 'node:readline';
import {fixture} from './auth-fixture.mjs';
const f=await fixture();
try{
  console.log(f.origin);
  for await(const line of createInterface({input:process.stdin})){
    if(line==='stop')break;
    if(line==='invite')console.log(await f.service.invite());
    else if(line==='mail')console.log(f.outbox.shift()?.url||'pending');
    else if(line.startsWith('admin '))console.log(await f.service.issueReset(line.split(' ')[1]));
    else throw Error('Unsupported fixture action');
  }
}finally{await f.close()}
