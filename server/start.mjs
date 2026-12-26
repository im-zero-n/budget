import {config} from './services.mjs';
import {server} from './http.mjs';
import {runtime} from './runtime.mjs';

const {port,host,railway}=runtime(process.env);
const settings=config();
const app=server({...settings,railway,personalRoom:process.env.PERSONAL_ROOM==='1',social:process.env.VILLAGE==='1'});
// Expiry is checked on every access. Reclaim stale rows only when the app is in use.
let cleanupAfter=0;
app.on('request',req=>{
  if(!req.url.startsWith('/api/')||Date.now()<cleanupAfter)return;
  cleanupAfter=Date.now()+3600000;
  settings.service.pruneExpired().catch(()=>console.error('Session cleanup unavailable'));
});
app.listen(port,host);
for(const signal of ['SIGTERM','SIGINT'])process.once(signal,()=>app.close(()=>settings.db.close()));
