import {pack,unpack} from './packing.mjs';
import {createHash} from 'node:crypto';
import {Rejected} from './accounts.mjs';

function validate(book){
  const obj=x=>x && typeof x==='object' && !Array.isArray(x);
  const id=x=>typeof x==='string' && /^[a-zA-Z0-9_.:-]{1,150}$/.test(x) && !['__proto__','constructor','prototype'].includes(x);
  const amount=n=>Number.isSafeInteger(n)&&n>=0;
  const check=b=>{if(!b)throw new Rejected(400)};
  check(obj(book)&&obj(book.months)&&Object.hasOwn(book.months,book.activeMonth));
  check(Array.isArray(book.categories)&&book.categories.some(c=>c&&!c.archived));
  const ids=new Set();
  for(const c of book.categories){
    check(obj(c)&&id(c.id)&&!ids.has(c.id)&&typeof c.label==='string'&&c.label.trim());
    ids.add(c.id);
  }
  for(const [k,m] of Object.entries(book.months)){
    check(/^\d{4}-(0[1-9]|1[0-2])$/.test(k)&&obj(m)&&Array.isArray(m.transactions)&&obj(m.budgetsById));
    check(Object.values(m.budgetsById).every(amount));
    const seen=new Set();
    for(const t of m.transactions){
      check(obj(t)&&id(t.id)&&!seen.has(t.id)&&ids.has(t.categoryId)&&amount(t.amount)&&t.amount>0);
      check(typeof t.date==='string'&&t.date.startsWith(k+'-')&&Number.isFinite(Date.parse(t.date))&&new Date(t.date).toISOString().slice(0,10)===t.date);
      seen.add(t.id);
    }
  }
  const plan=book.fixedPlan;
  check(obj(plan)&&amount(plan.expectedIncome)&&Array.isArray(plan.breakdownRows));
  for(const row of plan.breakdownRows)check(obj(row)&&id(row.id)&&Array.isArray(row.items)&&row.items.every(i=>obj(i)&&id(i.id)&&amount(i.amount)));
}
export function bookSession(token){
  if(!token||!/^[\w-]{43}$/.test(token))throw new Rejected(401);
  const digest=createHash('sha256').update(token).digest();
  // Prevent an old tab writing its data to a newly signed-in account.
  const binding=createHash('sha256').update('book:').update(digest).digest('hex');
  return {digest,binding};
}
export async function book(db,token,write){
  const {digest,binding}=bookSession(token);
  if(write){
    if(write.binding!==binding)throw new Rejected(401);
    if(!Number.isSafeInteger(write.expected)||write.expected<0||
      typeof write.request!=='string'||!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(write.request))throw new Rejected();
    if(write.partial!==undefined&&typeof write.partial!=='boolean')throw new Rejected();
    validate(write.body);
  }
  const {rows}=await db.query('select ledger_private.book_v2($1,$2,$3,$4,$5) as result',
    [digest,write?.expected??null,write?.request??null,write?JSON.stringify(await pack(write.body)):null,write?.partial===true]);
  const result=rows[0].result;
  if(result.status)throw new Rejected(result.status);
  if(!write){
    result.monthWrites=!result.body||!Object.hasOwn(result.body,'months');
    result.body=await unpack(result.body);
  }
  return {...result,binding};
}
