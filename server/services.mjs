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
  const pool=new pg.Pool({connectionString:databaseUrl,ssl:{rejectUnauthorized:true},max:5,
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
  const origin=required('APP_ORIGIN'),aliasDomain=required('AUTH_ALIAS_DOMAIN');
  if(!/^https:\/\/[a-z0-9.-]+(:\d+)?$/.test(origin)||!/^([a-z0-9-]+\.)+[a-z]{2,}$/.test(aliasDomain))throw Error('Invalid origin or alias domain');
  const key=Buffer.from(required('RECOVERY_KEY_B64'),'base64');
  const provider=supabase({url:required('SUPABASE_URL'),secret:required('SUPABASE_SECRET_KEY'),
    publishable:required('SUPABASE_PUBLISHABLE_KEY')});
  async function mail(email,url,purpose){
    const subject=purpose==='verify'?'월간 가계부 복구 이메일 확인':'월간 가계부 비밀번호 재설정';
    const res=await fetch('https://api.resend.com/emails',{method:'POST',redirect:'error',
      headers:{Authorization:'Bearer '+required('RESEND_API_KEY'),'Content-Type':'application/json'},
      body:JSON.stringify({from:required('MAIL_FROM'),to:[email],subject,
        text:subject+'\n15분 이내에 아래 링크를 한 번만 사용할 수 있어요. 직접 요청하지 않았다면 무시하세요.\n'+url}),
      signal:AbortSignal.timeout(8000)});
    if(!res.ok)throw Error('Delivery failed');
  }
  const db=connect(required('DATABASE_URL'));
  return {service:accounts({db,key,origin,provider,mail,aliasDomain}),origin,db};
}
