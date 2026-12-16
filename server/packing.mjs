import {gzip,gunzip} from 'node:zlib';
import {promisify} from 'node:util';
const compress=promisify(gzip), expand=promisify(gunzip);
export const limit=8*1024*1024;

// The server derives lengths from validated values. Never accept compressed client data.
export async function pack({months,...meta}){
 const parts={};
 for(const [key,value] of Object.entries(months)){
  const raw=Buffer.from(JSON.stringify(value));
  const zipped=await compress(raw);
  parts[key]={bytes:raw.length,data:zipped.toString('base64')};
 }
 return {meta,parts,metaBytes:Buffer.byteLength(JSON.stringify({...meta,months:{}}))};
}
export async function unpack(stored){
 if(!stored||Object.hasOwn(stored,'months'))return stored;
 const months={};
 let remaining=limit;
 for(const [key,{data,bytes}] of Object.entries(stored.parts)){
  if(!Number.isSafeInteger(bytes)||bytes<1||bytes>remaining)throw Error('Invalid month length');
  const raw=await expand(Buffer.from(data,'base64'),{maxOutputLength:bytes});
  if(raw.length!==bytes)throw Error('Incomplete month');
  remaining-=bytes;
  months[key]=JSON.parse(raw);
 }
 return {...stored.meta,months};
}
