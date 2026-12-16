import {readFileSync} from 'node:fs';
import {rootCertificates} from 'node:tls';
import pg from 'pg';
import {accounts} from './accounts.mjs';

function required(name){
  const value=process.env[name];
  if(!value)throw Error('Missing configuration: '+name);
  return value;
}
export function connect(databaseUrl){
  const url=new URL(databaseUrl);
  if(url.search || !['postgres:', 'postgresql:'].includes(url.protocol))throw Error('Use a PostgreSQL URL without query parameters');
  const ssl={rejectUnauthorized:true};
  // Supabase's published Postgres root. Keep host verification and scope trust to this pool.
  if(url.hostname.endsWith('.pooler.supabase.com')){
    ssl.ca=[...rootCertificates,readFileSync(new URL('./supabase-root-2021.pem',import.meta.url),'utf8')];
  }
  const pool=new pg.Pool({connectionString:databaseUrl,ssl,max:3,idleTimeoutMillis:10000,
    connectionTimeoutMillis:5000,statement_timeout:10000});
  pool.on('error',()=>console.error('Database connection lost'));
  return {
    query:(sql,args)=>pool.query(sql,args),
    async transaction(fn){
      const client=await pool.connect();
      try{
        await client.query('BEGIN');
        const result=await fn(client);
        await client.query('COMMIT');
        return result;
      }catch(e){
        await client.query('ROLLBACK');throw e;
      }finally{client.release()}
    },
    close:()=>pool.end()
  };
}

export function supabase({url,secret,publishable,request=fetch}){
  if(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url))throw Error('Invalid Auth endpoint');
  async function call(path,method,data,admin=true){
    const apiKey=admin?secret:publishable;
    const headers={apikey:apiKey,'Content-Type':'application/json'};
    if(apiKey.startsWith('eyJ'))headers.Authorization='Bearer '+apiKey;
    const res=await request(url+'/auth/v1/'+path,{method,headers,redirect:'error',
      body:JSON.stringify(data),signal:AbortSignal.timeout(8000)});
    if(!admin&&[400,401,422].includes(res.status))return null;
    if(!res.ok)throw Error('Auth service unavailable');
    if(method==='DELETE')return;
    const payload=await res.json();
    const uid=admin?payload.id:payload.user?.id;
    if(!uid||!/^([a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12})$/i.test(uid))throw Error('Missing Auth identity');
    return uid;
  }
  return {
    create:(email,password)=>call('admin/users','POST',{email,password,email_confirm:true}),
    remove:uid=>call('admin/users/'+encodeURIComponent(uid),'DELETE'),
    authenticate:(email,password)=>call('token?grant_type=password','POST',{email,password},false),
    changePassword:(uid,password)=>call('admin/users/'+encodeURIComponent(uid),'PUT',{password})
  };
}

export function config(){
  const origin=process.env.APP_ORIGIN||(process.env.RAILWAY_PUBLIC_DOMAIN?'https://'+process.env.RAILWAY_PUBLIC_DOMAIN:required('APP_ORIGIN'));
  const aliasDomain=process.env.AUTH_ALIAS_DOMAIN||'ledger.invalid';
  if(!/^https:\/\/[a-z0-9.-]+(:\d+)?$/.test(origin)||!/^([a-z0-9-]+\.)+[a-z]{2,}$/.test(aliasDomain))throw Error('Invalid origin or alias domain');
  const key=Buffer.from(required('THROTTLE_KEY_B64'),'base64');
  const provider=supabase({url:required('SUPABASE_URL'),secret:required('SUPABASE_SECRET_KEY'),
    publishable:required('SUPABASE_PUBLISHABLE_KEY')});
  const db=connect(required('DATABASE_URL'));
  return {service:accounts({db,key,origin,provider,aliasDomain,capacity:Number(process.env.SIGNUP_LIMIT??20)}),origin,db};
}
