// Trusted local operator only. No HTTP endpoint can mint an invite or admin reset link.
import {config} from './services.mjs';
const [, ,command,id,confirmation]=process.argv;
if(!(command==='invite'||(command==='reset'&&id&&confirmation==='--identity-confirmed'))){
  throw Error('Usage: invite | reset USERNAME --identity-confirmed');
}
if(!process.stdout.isTTY)throw Error('Use a private interactive terminal');
const {service,db}=config();
try{
  const url=command==='invite'?await service.invite():await service.issueReset(id);
  console.log(url);
}catch{console.error('Link issuance failed');process.exitCode=1}
finally{await db.close()}
