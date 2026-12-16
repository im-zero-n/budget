import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
import {Rejected} from './accounts.mjs';
const assets=new Map(['index.html','client.js','style.css'].map((name,i)=>[
  i?'/'+name:'/',{type:['text/html','text/javascript','text/css'][i],body:readFileSync(new URL('public/'+name,import.meta.url))}
]));
const cookie='__Host-ledger';
const sessionCookie=(t,age)=>cookie+'='+t+'; Secure; HttpOnly; SameSite=Strict; Path=/; Max-Age='+age;
async function bodyOf(req){
  let size=0;
  const bytes=[];
  for await(const chunk of req){
    size+=chunk.length;
    if(size>8192)throw new Rejected(413);
    bytes.push(chunk);
  }
  let data;
  try{data=JSON.parse(Buffer.concat(bytes).toString())}catch{throw new Rejected()}
  if(!data||Array.isArray(data)||typeof data!=='object')throw new Rejected();
  return data;
}
export function server({service,origin}){
  return createServer({requestTimeout:15000,headersTimeout:10000},async(req,res)=>{
    res.setHeader('Cache-Control','no-store');
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('Referrer-Policy','no-referrer');
    res.setHeader('Content-Security-Policy',"default-src 'none';script-src 'self';style-src 'self';connect-src 'self';form-action 'self';frame-ancestors 'none';base-uri 'none'");
    const reply=(status,data)=>{
      res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(data));
    };
    try{
      const file=assets.get(req.url);
      if(file&&req.method==='GET'){
        res.writeHead(200,{'Content-Type':file.type+'; charset=utf-8'});return res.end(file.body);
      }
      const t=(req.headers.cookie||'').split(/;\s*/).find(x=>x.startsWith(cookie+'='))?.slice(cookie.length+1);
      if(req.method==='GET'&&req.url==='/api/session'){
        const {username,nickname,verified}=await service.session(t);
        return reply(200,{username,nickname,verified});
      }
      if(req.method!=='POST'||req.headers.origin!==origin||
        req.headers['content-type']?.split(';')[0]!=='application/json')throw new Rejected(403);
      const data=await bodyOf(req);
      await service.throttle('ip',req.socket.remoteAddress,80);
      switch(req.url){
        case '/api/signup':return reply(201,await service.signup(data));
        case '/api/login':{
          const session=await service.login(data);
          await service.logout(t);
          res.setHeader('Set-Cookie',sessionCookie(session,604800));break;
        }
        case '/api/logout':
          await service.logout(t);
          res.setHeader('Set-Cookie',sessionCookie('',0));break;
        case '/api/recover':
          // No indication whether this username has a verified recovery address.
          service.recover(data.username).catch(()=>{});
          return reply(202,{ok:true});
        case '/api/verify':await service.verify(data.token);break;
        case '/api/reset':
          await service.reset(data.token,data.password);
          await service.logout(t);res.setHeader('Set-Cookie',sessionCookie('',0));break;
        case '/api/email':await service.email(t,data.email,data.password);break;
        default:throw new Rejected(404);
      }
      reply(200,{ok:true});
    }catch(error){
      const status=error instanceof Rejected?error.status:503;
      if(status===503)console.error('Service unavailable');
      reply(status,{ok:false});
    }
  });
}
