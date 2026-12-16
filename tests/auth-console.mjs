// Ephemeral local test harness. Secrets never appear on a browser-accessible endpoint.
import {createInterface} from 'node:readline';
import {fixture} from './auth-fixture.mjs';
const f=await fixture();
try{
  console.log(f.origin);
  for await(const line of createInterface({input:process.stdin})){
    if(line==='stop')break;
    else throw Error('Unsupported fixture action');
  }
}finally{await f.close()}
