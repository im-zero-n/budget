const $=id=>document.getElementById(id);
const form=document.querySelector('form');
window.addEventListener('hashchange',()=>{if(location.hash)location.reload()});
const params=new URLSearchParams(location.hash.slice(1));
const resume=location.search==='?book';
history.replaceState(null,'','/');
const link=['invite','reset','verify'].find(k=>params.has(k));
let token=link?params.get(link):'',mode;
params.forEach((_,key)=>params.delete(key));
const screens={
 login:['로그인','초대받은 분은 초대 링크에서 가입해 주세요.','username password','로그인'],
 signup:['회원가입','복구 이메일은 선택이에요. 등록하지 않으면 비밀번호 재설정 시 관리자 확인이 필요해요.','nickname username password again email','초대 수락 및 가입'],
 email:['계정 관리','','password email','확인 메일 보내기'],
 verify:['복구 이메일 확인','본인이 요청한 경우에만 확인해 주세요.','','이메일 확인'],
 reset:['새 비밀번호 설정','저장하면 모든 기기에서 다시 로그인해야 해요.','password again','비밀번호 변경'],
 recover:['비밀번호 찾기','이메일을 등록하지 않았다면 관리자에게 본인 확인 후 일회용 재설정 링크를 요청하세요.','username','복구 메일 요청']
};
function display(next,message=''){
 mode=next;
 $('demo').hidden=mode!=='login';$('open').hidden=mode!=='email';
 form.reset();
 const [title,detail,fields,action]=screens[mode];
 $('title').textContent=title;$('detail').textContent=detail;
 for(const id of ['nickname','username','password','again','email']){
  $(id+'Field').hidden=$(id).disabled=!fields.split(' ').includes(id);
 }
 $('password').type=$('again').type='password';
 $('passLabel').textContent=mode==='reset'?'새 비밀번호':mode==='email'?'현재 비밀번호':'비밀번호';
 $('password').autocomplete=$('again').disabled?'current-password':'new-password';
 $('revealField').hidden=$('password').disabled;
 $('email').required=mode==='email';
 $('mailLabel').textContent=mode==='signup'?'복구 이메일 (선택)':'새 복구 이메일';
 $('submit').textContent=action;$('result').textContent=message;
 $('recover').hidden=mode!=='login';
 $('back').hidden=mode==='login'||mode==='email';
 $('logout').hidden=mode!=='email';
}
async function request(path,body){
 const response=await fetch('/api/'+path,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{});
 if(!response.ok)throw response.status;
 return response.json();
}
async function current(){
 const info=await request('session');
 display('email');
 $('title').textContent=info.nickname+' 님';
 $('detail').textContent=info.username+' · '+(info.verified?'복구 이메일 확인 완료':'등록된 복구 이메일이 없어요.')+' 새 주소는 확인 후 적용돼요.';
}
$('back').onclick=()=>{token='';display('login')};
$('recover').onclick=()=>display('recover');
$('reveal').onchange=()=>{$('password').type=$('again').type=$('reveal').checked?'text':'password'};
$('logout').onclick=async()=>{
 try{await request('logout',{});display('login','로그아웃했어요.')}
 catch{$('result').textContent='로그아웃을 완료하지 못했어요. 다시 시도하세요.'}
};
form.onsubmit=async event=>{
 event.preventDefault();
 if(!$('again').disabled&&$('again').value!==$('password').value){
  $('result').textContent='비밀번호가 서로 달라요.';$('again').focus();return;
 }
 const data={};
 for(const id of ['nickname','username','password','email'])if(!$(id).disabled)data[id]=$(id).value;
 if(mode==='signup')data.invite=token;
 if(mode==='verify'||mode==='reset')data.token=token;
 document.querySelector('main').inert=true;
 try{
  const result=await request(mode,data);
  token='';
  if(mode==='login'){await current();await openBook(false)}
  else if(mode==='email'){await current();$('result').textContent='보낸 링크를 15분 안에 확인하세요.'}
  else if(mode==='signup')display('login','가입했어요. '+({sent:'복구 메일을 확인하세요.',skipped:'아이디로 로그인하세요.',retry:'로그인 후 복구 이메일을 다시 등록하세요.'})[result.verification]);
  else if(mode==='verify')display('login','복구 이메일을 확인했어요.');
  else if(mode==='recover')display('login','등록된 주소가 있다면 확인 메일이 발송돼요.');
  else display('login','새 비밀번호로 로그인하세요.');
 }catch(status){
  $('result').textContent=status===429?'잠시 후 다시 시도하세요.':status===401?'아이디와 비밀번호를 확인하세요.':status===400?'정보가 올바르지 않거나 링크가 만료됐어요.':'처리 결과를 확인하지 못했어요. 잠시 후 다시 시도하세요.';
 }finally{document.querySelector('main').inert=false}
};
display(link==='invite'?'signup':link||'login');
let frame,base,draft,pending,saving=false,blocked=false,practice=false;
const dirty=()=>!!(pending||draft||saving);
const status=text=>$('state').textContent=text;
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
async function openBook(demo){
 $('open').disabled=$('demo').disabled=true;
 try{
  practice=demo;
  base=demo?{}:await request('book');
  blocked=false;
  $('retry').hidden=true;
  $('owner').textContent=demo?'체험':base.username;
  $('exit').textContent=demo?'체험 종료':'계정 관리';
  for(const id of ['download','restore'])$(id).hidden=$(id).disabled=demo;
  document.querySelector('main').hidden=true;
  $('workspace').hidden=false;
  status(demo?'예시 데이터예요. 변경 내용은 저장되지 않아요.':base.body?'최신 기록을 불러왔어요.':'첫 입력부터 계정에 자동 저장돼요.');
  if(!demo)history.replaceState(null,'','/?book');
  mount(base.body);
 }catch{
  $('result').textContent='가계부를 불러오지 못했어요. 로그인과 연결을 확인하세요.';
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
    pending=JSON.stringify({binding:base.binding,expected:base.revision,request:crypto.randomUUID(),body:draft});
    draft=null;
   }
   const res=await fetch('/api/book',{method:'POST',headers:{'Content-Type':'application/json'},body:pending});
   if(!res.ok)throw res.status;
   const saved=await res.json();
   base.revision=saved.revision;
   pending=null;
  }
  status('계정에 저장했어요.');
  $('restore').disabled=false;
 }catch(code){
  blocked=[400,401,409,413].includes(code);
  $('retry').hidden=blocked;
  status(({400:'입력 형식을 확인하세요.',401:'로그인이 변경되거나 만료됐어요.',409:'다른 기기에서 먼저 저장했어요.',413:'저장 가능한 크기를 넘었어요.',429:'잠시 후 다시 시도하세요.'})[code]||'연결을 확인하고 다시 시도하세요.');
  $('state').append(blocked?' 저장하지 못했어요. JSON 백업 후 새로고침하세요.':' 창을 닫으면 변경 내용이 사라질 수 있어요.');
 }finally{saving=false}
}
$('retry').onclick=flush;
$('demo').onclick=()=>openBook(true);
$('open').onclick=()=>openBook(false);
$('exit').onclick=()=>{
 if(dirty()&&!confirm('저장하지 못한 변경 내용이 사라져요. JSON 백업 없이 나갈까요?'))return;
 draft=pending=null;
 location.replace('/');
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
$('download').onclick=()=>download(contents().exportLedger());
$('restore').onclick=()=>$('file').click();
$('file').onchange=async()=>{
 const file=$('file').files[0];
 $('file').value='';
 if(!file||dirty()||practice)return;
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
 form.inert=true;
 $('demo').disabled=true;
 try{
  await current();
  if(resume)await openBook(false);
 }catch{}finally{form.inert=false;$('demo').disabled=false}
}
