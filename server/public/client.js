import {prepare} from './changes.mjs';
const $=id=>document.getElementById(id);
const form=document.querySelector('form');
window.addEventListener('hashchange',()=>{if(location.hash)location.reload()});
const params=new URLSearchParams(location.hash.slice(1));
history.replaceState(null,'','/');
const link=['invite','reset'].find(k=>params.has(k));
let token=link?params.get(link):'',mode;
params.forEach((_,key)=>params.delete(key));
const screens={
 login:['로그인','처음이라면 받은 초대 링크로 가입하세요.','username password','로그인'],
 signup:['회원가입','비밀번호를 잊으면 관리자의 본인 확인이 필요해요.','nickname username password again','가입하고 시작하기'],
 reset:['새 비밀번호 설정','저장하면 모든 기기에서 다시 로그인해야 해요.','password again','비밀번호 변경'],
 recover:['비밀번호 재설정 안내','초대한 관리자에게 평소 연락하던 방법으로 아이디를 알려 주세요. 본인 확인 후 받은 링크는 15분 안에 한 번만 쓸 수 있어요. 비밀번호는 누구에게도 알려 주지 마세요.','','']
};
function display(next,message=''){
 mode=next;
 $('demo').hidden=mode!=='login';$('open').hidden=true;
 form.reset();
 const [title,detail,fields,action]=screens[mode];
 $('title').textContent=title;$('detail').textContent=detail;
 for(const id of ['nickname','username','password','again']){
  $(id+'Field').hidden=$(id).disabled=!fields.split(' ').includes(id);
 }
 $('password').type=$('again').type='password';
 $('passLabel').textContent=mode==='reset'?'새 비밀번호':'비밀번호';
 $('password').autocomplete=$('again').disabled?'current-password':'new-password';
 $('revealField').hidden=$('password').disabled;
 form.hidden=mode==='recover';
 $('submit').textContent=action;$('result').textContent=message;
 $('recover').hidden=mode!=='login';
 $('back').hidden=mode==='login';
}
async function request(path,body){
 const response=await fetch('/api/'+path,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{});
 if(!response.ok)throw response.status;
 return response.json();
}
$('back').onclick=()=>{token='';display('login')};
$('recover').onclick=()=>display('recover');
$('reveal').onchange=()=>{$('password').type=$('again').type=$('reveal').checked?'text':'password'};
form.onsubmit=async event=>{
 event.preventDefault();
 if(!$('again').disabled&&$('again').value!==$('password').value){
  $('result').textContent='비밀번호가 서로 달라요.';$('again').focus();return;
 }
 const data={};
 for(const id of ['nickname','username','password'])if(!$(id).disabled)data[id]=$(id).value;
 if(mode==='signup')data.invite=token;
 if(mode==='reset')data.token=token;
 document.querySelector('main').inert=true;
 try{
  await request(mode,data);
  token='';
  if(mode==='signup'||mode==='login'){
   form.reset();
   if(mode==='signup'){
    try{await request('login',{username:data.username,password:data.password})}
    catch{display('login','가입했어요. 아이디와 비밀번호로 로그인하세요.');return}
   }
   await openBook(false);
  }
  else display('login','새 비밀번호로 로그인하세요.');
 }catch(status){
  $('result').textContent=status===429?'잠시 후 다시 시도하세요.':status===401?'아이디와 비밀번호를 확인하세요.':status===400?'정보가 올바르지 않거나 링크가 만료됐어요.':'처리 결과를 확인하지 못했어요. 잠시 후 다시 시도하세요.';
 }finally{document.querySelector('main').inert=false}
};
display(link==='invite'?'signup':link||'login');
let frame,base,draft,pending,saving=false,blocked=false,practice=false;
const dirty=()=>!!(pending||draft||saving);
const status=text=>{
 $('state').textContent=$('summary').textContent=text;
 $('quick-backup').hidden=true;
};
const contents=()=>frame.contentWindow;
function mount(body){
 frame?.remove();
 const box=new Map();
 $('points').hidden=true;
 $('points').onchange=null;
 $('points').replaceChildren();
 const context=window.lab={
  store:()=>({getItem:k=>box.get(k)??null,setItem:(k,v)=>box.set(k,v),removeItem:k=>box.delete(k)}),
  start(sample,empty){return practice?sample:body?contents().normalizeBackup(body):empty},
  view(){},
  recovery(rows){
   if(practice||window.lab!==context)return;
   const list=$('points');
   list.hidden=!rows.length;
   list.replaceChildren(new Option('변경 전 백업 받기',''));
   rows.forEach((row,i)=>list.add(new Option(new Date(row.createdAt).toLocaleTimeString('ko-KR')+' '+row.reason,String(i))));
   list.onchange=()=>{
    if(list.value!=='')download(rows[Number(list.value)].snapshot);
    list.value='';
   };
  },
  put(){
   if(practice||window.lab!==context)return;
   draft=contents().exportLedger();
   if(!blocked&&$('retry').hidden)flush();
  }
 };
 frame=document.createElement('iframe');
 frame.title='월간 가계부';
 frame.onload=()=>{
  if(window.lab!==context)return;
  if(!contents().bookReady){
   frame.remove();status('가계부를 열 수 없어요. 원본은 유지했어요.');
   $('restore').disabled=$('download').disabled=true;
  }
 };
 frame.src='/frame';
 $('workspace').append(frame);
}
async function openBook(demo,initial=false){
 $('open').disabled=$('demo').disabled=true;
 try{
  practice=demo;
  base=demo?{}:await request('book');
  blocked=false;
  $('retry').hidden=true;
  $('owner').textContent=demo?'체험':base.username;
  $('exit').textContent=demo?'체험 종료':'데이터 관리';
  $('exit').setAttribute('aria-haspopup',demo?'false':'dialog');
  for(const id of ['download','restore'])$(id).hidden=$(id).disabled=demo;
  document.querySelector('main').hidden=true;
  $('workspace').hidden=false;
  status(demo?'체험 중 · 저장 안 됨':base.body?'최신 기록을 불러왔어요.':'입력하면 자동 저장돼요.');
  if(!demo)history.replaceState(null,'','/?book');
  mount(base.body);
 }catch(code){
  if(code===401)display('login',initial?'':'로그인이 만료됐어요. 다시 로그인하세요.');
  else{
   display('login','가계부를 불러오지 못했어요. 연결을 확인하고 다시 시도하세요.');
   $('open').hidden=false;
  }
 }finally{$('open').disabled=$('demo').disabled=false}
}
async function flush(){
 if(saving||blocked||!dirty())return;
 saving=true;
 $('restore').disabled=true;
 $('retry').hidden=true;
 status('저장 중…');
 try{
  while(pending||draft){
   if(!pending){
    const snapshot=structuredClone(draft);
    pending={snapshot,wire:JSON.stringify(prepare(base,snapshot,crypto.randomUUID()))};
    draft=null;
   }
   const res=await fetch('/api/book',{method:'POST',headers:{'Content-Type':'application/json'},body:pending.wire});
   if(!res.ok)throw res.status;
   const saved=await res.json();
   base.revision=saved.revision;
   base.body=pending.snapshot;
   base.monthWrites=true;
   pending=null;
  }
  status('계정에 저장했어요.');
  $('restore').disabled=false;
 }catch(code){
  blocked=[400,401,409,413].includes(code);
  $('retry').hidden=blocked;
  status(({400:'입력 형식을 확인하세요.',401:'로그인이 변경되거나 만료됐어요.',409:'다른 기기에서 먼저 저장했어요.',413:'저장 가능한 크기를 넘었어요.',429:'잠시 후 다시 시도하세요.'})[code]||'연결을 확인하고 다시 시도하세요.');
  $('state').append(blocked?' 저장하지 못했어요. JSON 백업 후 새로고침하세요.':' 창을 닫으면 변경 내용이 사라질 수 있어요.');
  $('summary').textContent=$('state').textContent;
  $('quick-backup').hidden=false;
 }finally{saving=false}
}
$('retry').onclick=flush;
$('demo').onclick=()=>openBook(true);
$('open').onclick=()=>openBook(false);
const menu=$('manage');
$('exit').onclick=()=>{
 if(practice){location.replace('/');return}
 $('notice').textContent='';
 menu.showModal();
};
$('close').onclick=()=>menu.close();
$('logout').onclick=async()=>{
 if(saving){$('notice').textContent='저장이 끝난 뒤 다시 시도하세요.';return}
 if(dirty()&&!confirm('저장하지 못한 변경 내용이 사라져요. 백업 없이 로그아웃할까요?'))return;
 menu.inert=true;
 menu.oncancel=e=>e.preventDefault();
 try{
  await request('logout',{});
  draft=pending=null;
  location.replace('/');
 }catch{
  menu.inert=false;
  menu.oncancel=null;
  $('notice').textContent='로그아웃하지 못했어요. 연결을 확인하고 다시 시도하세요.';
 }
};
window.addEventListener('beforeunload',e=>{if(dirty()){e.preventDefault();e.returnValue=true}});
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
function download(payload){
 const url=URL.createObjectURL(new Blob([JSON.stringify(payload)],{type:'application/json'}));
 const link=document.createElement('a');
 link.href=url;
 link.download='가계부_백업_'+payload.activeMonth+'.json';
 link.click();
 setTimeout(()=>URL.revokeObjectURL(url),60000);
}
$('quick-backup').onclick=$('download').onclick=()=>download(contents().exportLedger());
$('restore').onclick=()=>$('file').click();
$('file').onchange=async()=>{
 const file=$('file').files[0];
 $('file').value='';
 if(!file||dirty()||practice)return;
 menu.close();
 const revision=base.revision;
 try{
  if(file.size>8*1024*1024)throw Error();
  const data=contents().normalizeBackup(JSON.parse((await file.text()).replace(/^\uFEFF/,'')));
  if(dirty()||revision!==base.revision)return;
  const months=Object.values(data.months);
  const count=months.reduce((n,m)=>n+m.transactions.length,0);
  if(!confirm('현재 장부를 JSON으로 내려받고 계정 전체를 '+months.length+'개월, 지출 '+count+'건으로 교체할까요? 백업 파일은 암호화되지 않아요.'))return;
  download(contents().exportLedger());
  frame.inert=true;
  $('restore').disabled=true;
  $('exit').disabled=true;
  status('복원 중…');
  try{
   const requestId=crypto.randomUUID();
   const saved=await request('book',{expected:revision,binding:base.binding,request:requestId,body:data});
   base.revision=saved.revision;
   base.body=structuredClone(data);
   base.monthWrites=true;
   mount(data);
   status('계정에 복원했어요.');
   $('restore').disabled=false;
  }catch(code){
   if(code===400||code===413){
    status('파일 형식이나 용량을 확인하세요. 장부는 변경하지 않았어요.');
    frame.inert=false;
    $('restore').disabled=false;
   }else{
    status(code===409?'다른 기기의 기록을 보호하기 위해 복원을 중단했어요. 새로고침하세요.':'복원 결과를 확인할 수 없어요. 새로고침해서 계정 기록을 확인하세요.');
   }
  }finally{$('exit').disabled=false}
 }catch{status('백업 파일의 형식과 크기를 확인하세요. 장부는 변경하지 않았어요.')}
};

if(!link){
 document.querySelector('main').inert=true;
 try{await openBook(false,true)}
 finally{document.querySelector('main').inert=false}
}
