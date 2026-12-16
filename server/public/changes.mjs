// A normalized view must never replace the last acknowledged state on a failed save.
function same(a,b){
 if(a===b)return true;
 if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false;
 const keys=Object.keys(a);
 return keys.length===Object.keys(b).length&&keys.every(k=>Object.hasOwn(b,k)&&same(a[k],b[k]));
}
export function prepare(base,body,request){
 const header={binding:base.binding,expected:base.revision,request};
 const before=base.body;
 if(base.monthWrites&&before&&same(before.categories,body.categories)){
  const keys=Object.keys(body.months);
  if(keys.length===Object.keys(before.months).length&&keys.every(k=>Object.hasOwn(before.months,k))){
   const changed=keys.filter(k=>k===body.activeMonth||!same(before.months[k],body.months[k]));
   if(changed.length<keys.length){
    const months=Object.fromEntries(changed.map(k=>[k,body.months[k]]));
    return {...header,partial:true,body:{...body,months}};
   }
  }
 }
 return {...header,body};
}
