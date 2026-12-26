// Ephemeral local test harness. Secrets never appear on a browser-accessible endpoint.
import {createInterface} from 'node:readline';
import {fixture} from './auth-fixture.mjs';
const f=await fixture(process.argv.includes('--room'), Date.now,process.argv.includes('--social'));
try{
  if (process.argv.includes('--admin')) {
    for (const username of ['fixture_admin', 'fixture_other']) {
      await f.service.signup({username, nickname: username==='fixture_admin'?'연습':'abcdefghijkl',
        password:'test-password',again:'test-password'});
    }
    await f.db.exec(`update ledger_private.registration set owner_uid=(
      select uid from ledger_private.members where username='fixture_admin');
      update ledger_private.identities set welcomed=true;`);
  }
  console.log(f.origin);
  for await(const line of createInterface({input:process.stdin})){
    if(line==='stop')break;
    else throw Error('Unsupported fixture action');
  }
}finally{await f.close()}
