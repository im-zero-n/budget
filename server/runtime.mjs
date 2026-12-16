import {isIP} from 'node:net';
export function runtime(env){
  const railway=Boolean(env.RAILWAY_PROJECT_ID&&env.RAILWAY_SERVICE_ID);
  const port=Number(env.PORT??8080);
  if(!Number.isInteger(port)||port<1||port>65535)throw Error('Invalid PORT');
  return {railway,port,host:railway?'0.0.0.0':'127.0.0.1'};
}
export function clientAddress(req,railway){
  const real=req.headers['x-real-ip'];
  if(railway&&req.headers['x-forwarded-proto']==='https'&&typeof real==='string'&&isIP(real))return real;
  return req.socket.remoteAddress;
}
