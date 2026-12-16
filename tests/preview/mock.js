const $=id=>document.getElementById(id);
const copy=x=>JSON.parse(JSON.stringify(x));
const storeKey='phase8-id-trial-v1';
const store=JSON.parse(sessionStorage.getItem(storeKey)||'{"accounts":{},"profiles":[]}');
let user,device,frame,account,client,dirty=false,signup=false,reset=false;
function persist(){
 if(user==="demo")return true;
 try{sessionStorage.setItem(storeKey,JSON.stringify(store));dirty=false;return true}
 catch{dirty=true;return false}
}
function dialog(title,body,actions){
 const d=$('popup');
 d.querySelector('section').replaceChildren();
 d.querySelector('h3').textContent=title;d.querySelector('p').textContent=body;
 const area=d.querySelector('div');area.replaceChildren();
 for(const [text,fn] of Object.entries(actions)){
  const b=document.createElement('button');b.textContent=text;
  if(!area.childElementCount)b.className='primary';
  b.onclick=()=>{d.close();fn()};area.append(b);
 }
 d.showModal();
}
const close={'닫기':()=>{}};
let resetFor=null;
function showSecrets(visible){
 for(const id of ['pass','confirm'])$(id).type=visible?'text':'password';
 $('reveal').textContent=visible?'숨기기':'보기';
 $('reveal').setAttribute('aria-pressed',String(visible));
}
$('reveal').onclick=()=>showSecrets($('pass').type==='password');
function warn(id,message){
 $('hint').textContent=message;
 const target=$(id);
 target.setAttribute('aria-invalid','true');
 target.setAttribute('aria-describedby','hint');
 target.focus();
}
function clearErrors(){
 $('hint').textContent='';
 for(const input of $('auth').querySelectorAll('[aria-invalid]')){
  input.removeAttribute('aria-invalid');input.removeAttribute('aria-describedby');
 }
}
$('auth').oninput=clearErrors;
const idText=()=>$('username').value.trim().toLowerCase();
const findProfile=()=>store.profiles.find(p=>p.id===idText());
function mode(next,profile=null){
 clearErrors();showSecrets(false);
 signup=next==='signup';reset=next==='reset';resetFor=reset?profile:null;
 $('username').readOnly=reset;
 $('nickname').hidden=$('invite').hidden=$('optional').hidden=!signup;
 $('email').disabled=!signup;$('nick').required=signup;
 $('repeat').hidden=!(signup||reset);$('confirm').required=signup||reset;
 $('demo').hidden=signup||reset;
 $('split').textContent=signup?'회원가입':reset?'새 비밀번호 설정':'로그인';
 $('pass-title').textContent=reset?'새 비밀번호':'비밀번호';
 $('submit').textContent=signup?'가입하고 시작하기':reset?'새 비밀번호 저장':'로그인';
 $('switch').textContent=signup||reset?'로그인으로 돌아가기':'회원가입';
 $('reset').hidden=signup||reset;$('hint').textContent='';
 for(const id of ['nick','email','pass','confirm'])$(id).value='';
 $('welcome').scrollTop=0;
 if(signup)$('nick').focus({preventScroll:true});
 if(reset)$('pass').focus({preventScroll:true});
}
$('switch').onclick=()=>mode(signup||reset?'login':'signup');
$('reset').onclick=()=>{
 const profile=findProfile();
 if(!profile){
  const label=document.createElement('label');
  label.textContent='가입한 아이디';
  const input=document.createElement('input');input.id='lookup';input.maxLength=24;input.autocapitalize='none';input.value=idText();
  label.append(input);
  const section=$('popup').querySelector('section');
  dialog('비밀번호 찾기','연습 계정에 사용할 수 있는 복구 방법을 확인해요.',{
   '복구 방법 확인':()=>{
    $('username').value=input.value.trim();
    if(!findProfile())return warn('username','이 탭에서 가입한 아이디를 확인하세요.');
    $('reset').click();
   },...close
  });
  section.replaceChildren(label);input.focus();
  input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();$('popup').querySelector('button').click()}};
  return;
 }
 const actions={};
 if(profile.emailVerified)actions['모의 복구 메일 열기']=()=>mode('reset',profile);
 actions['관리자에게 초기화 요청']=()=>dialog('본인 확인 · 모의 절차','실제로 요청을 전송하지 않아요. 운영자가 본인 확인 후 한 번만 쓸 수 있는 링크를 보낸 상황을 체험해요.',{'모의 재설정 링크 열기':()=>mode('reset',profile),...close});
 dialog('비밀번호 찾기',profile.emailVerified?'등록한 복구 이메일이나 관리자 확인으로 재설정할 수 있어요. 실제 메일은 발송되지 않아요.':'복구 이메일이 등록되지 않았어요. 관리자에게 초기화를 요청하세요.',{...actions,...close});
};
$('demo').onclick=()=>login('demo');
async function verifier(pass,salt){
 const bytes=s=>new TextEncoder().encode(s);
 const base=await crypto.subtle.importKey('raw',bytes(pass),'PBKDF2',false,['deriveBits']);
 const hash=await crypto.subtle.deriveBits({name:'PBKDF2',iterations:600000,hash:'SHA-256',salt:bytes(salt)},base,256);
 return btoa(String.fromCharCode(...new Uint8Array(hash)));
}
function verifyEmail(profile,done){
 dialog('복구 이메일 확인','실제 메일은 보내지 않아요. 확인을 마쳐야 복구에 이용할 수 있어요. 이 시안에는 주소 대신 확인 여부만 남아요.',{
  '모의 이메일 확인':()=>{profile.emailVerified=true;if(!persist())profile.emailVerified=false;done()},
  '나중에':done
 });
}
$('auth').onsubmit=async e=>{
 e.preventDefault();
 const hint=$('hint'),pass=$('pass').value,nick=$('nick').value.trim(),id=idText();
 const profile=findProfile(),withMail=signup&&$('email').value.trim()!=='';
 if(!/^[a-z0-9_]{3,24}$/.test(id))return warn('username','아이디는 영문, 숫자, 밑줄로 3~24자를 입력하세요.');
 if(signup&&!nick)return warn('nick','표시할 이름을 입력하세요.');
 if(signup&&profile)return warn('username','이미 사용 중인 아이디예요.');
 if(withMail&&!/^[^@\s]+@example\.test$/i.test($('email').value.trim()))return warn('email','시제품에서는 name@example.test처럼 연습용 주소를 입력하세요.');
 if((signup||reset)&&pass!==$('confirm').value)return warn('confirm','비밀번호가 서로 달라요.');
 if(!signup&&(!profile||(reset&&profile!==resetFor)))return warn('username','아이디와 비밀번호를 확인하세요.');
 $('welcome').inert=true;
 try{
  const salt=signup||reset?crypto.randomUUID():profile.salt;
  const hash=await verifier(pass,salt);
  if(signup){
   const p={uid:crypto.randomUUID(),id,name:nick,salt,hash,emailVerified:false};
   store.profiles.push(p);
   if(!persist()){store.profiles.pop();return hint.textContent='저장 공간이 부족해요.'}
   mode('login');
   if(withMail)return verifyEmail(p,()=>login(p.uid));
   login(p.uid);
  }else if(reset){
   const old={...profile};Object.assign(profile,{salt,hash});
   if(!persist()){Object.assign(profile,old);return hint.textContent='저장 공간이 부족해요.'}
   mode('login');hint.textContent='변경한 비밀번호로 로그인하세요.';
  }else if(hash===profile.hash)login(profile.uid);
  else {showSecrets(false);$('pass').value='';warn('pass','아이디와 비밀번호를 확인하세요.');}
 }finally{$('welcome').inert=false;if(!$('welcome').hidden)$('auth').querySelector('[aria-invalid]')?.focus()}
};
function login(id){
 user=id;mode('login');$('username').value='';dirty=false;
 const demo=id==='demo';
 const empty={pc:{},mobile:{},history:[],revision:1};
 account=demo?empty:(store.accounts[id]??=empty);
 $('welcome').hidden=true;$('bar').hidden=false;
 $('name').textContent=demo?'예시 장부':store.profiles.find(p=>p.uid===id).name+' · 연습용';
 $('exit').textContent=demo?'체험 종료':'로그아웃';
 show(account.last||(innerWidth<640?'mobile':'pc'));
}
function show(next){
 device=account.last=next;client=account[next];frame?.remove();
 for(const d of ['pc','mobile'])$(d).classList.toggle('active',d===device);
 $('status').textContent='장부 여는 중…';
 const box=new Map(),owner=client;
 const context=window.lab={offline:{},store:()=>({getItem:k=>box.get(k)??null,setItem:(k,v)=>box.set(k,v),removeItem:k=>box.delete(k)}),
 start(sample,empty){
  if(context!==window.lab||owner!==client)return empty;
  sample.months[sample.activeMonth].budgetsById.demo_4=40000;
  sample.uiState.categoryTableCollapsed=false;
  account.server??=copy(user==='demo'?sample:empty);
  if(!client.data||!client.pending&&!client.offline){
   const last=client.data?.activeMonth;
   client.data=copy(account.server);client.base=account.revision;
   if(last&&client.data.months[last])client.data.activeMonth=last;
  }
  report();return copy(client.data);
 },
 view(data){if(context!==window.lab)return;client.data=copy(data);report()},
 put(data){if(context!==window.lab)return;client.data=copy(data);client.pending=true;sync()}
 };
 frame=document.createElement('iframe');frame.title='연습용 월간 가계부';
 if(next==='mobile')frame.style.maxWidth='390px';
 frame.src='app.html';document.body.append(frame);
}
function conflict(){return client.pending&&client.base!==account.revision}
function report(){
 persist();
 $('network').textContent=client.offline?'다시 연결':'연결 끊기';
 $('status').classList.toggle('alert',dirty||!!client.offline||!!conflict());
 $('status').textContent=dirty?'탭 저장 실패 · JSON 파일을 내려받으세요':conflict()?'두 기록이 달라요 · 데이터 관리에서 비교하세요':client.offline?(client.pending?'오프라인 · 이 기기에만 저장됨':'오프라인 · 이전 기록 표시 중'):user==='demo'?'체험을 종료하면 변경 내용이 사라져요.':'가상 서버에 저장됨 · 버전 '+account.revision;
}
function sync(){
 if(client.pending&&!client.offline&&!conflict()){
  account.server=copy(client.data);client.base=++account.revision;client.pending=false;
 }
 report();
}
function summary(data){
 const months=Object.values(data.months),list=months.flatMap(m=>m.transactions);
 const sum=list.reduce((s,t)=>s+t.amount,0);
 if(!Number.isSafeInteger(sum))return '합계 확인 필요';
 return months.length+'개월 · '+list.length+'건 · '+sum.toLocaleString('ko-KR')+'원';
}
function backup(data,label){
 const now=Date.now();
 account.history=[{data:copy(data),label:label+' · '+new Date(now).toLocaleString('ko-KR'),time:now},...account.history.filter(h=>now-h.time<30*86400000)].slice(0,10);
}
function keepCopy(label){
 const old=account.history;
 backup(client.data,label);
 if(persist())return true;
 account.history=old;report();
 dialog('사본을 만들지 못했어요','저장 공간이 부족해 현재 기록을 유지했어요. JSON 파일을 먼저 내려받으세요.',{'JSON 다운로드':download,...close});
 return false;
}
function compare(){
 dialog('두 기록 비교','기기　'+summary(client.data)+'\n서버　'+summary(account.server)+'\n기기 사본은 이전 기록에서 다시 열 수 있어요.',{
 '기기 사본 보관 후 서버 장부 열기':()=>{if(!keepCopy('기기 사본'))return;client.pending=false;show(device)},'나중에 결정':()=>{}});
}
function download(){
 const file={backupVersion:1,...frame.contentWindow.exportLedger()};
 const a=document.createElement('a');a.download='월간가계부_'+file.activeMonth+'.json';
 a.href=URL.createObjectURL(new Blob([JSON.stringify(file,null,2)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
}
const canRestore=()=>!dirty&&!client.offline&&!client.pending&&client.base===account.revision;
function preview(next,title){
 if(!canRestore())return dialog('복원 보류','먼저 연결 상태와 저장 충돌을 확인하세요.',close);
 const base=account.revision,owner=client;
 dialog(title,$('name').textContent+' 계정의 모든 달이 교체돼요.\n현재　'+summary(client.data)+'\n복원　'+summary(next)+'\n복원 직전 장부를 이전 기록에 보관해요.',{
 '현재 장부 보관 후 복원':()=>{
  if(client!==owner||base!==account.revision||!canRestore())return dialog('기록이 바뀌었어요','다시 확인해 주세요.',close);
  const before=copy(account);
  backup(client.data,'복원 직전');
  client.data=copy(next);client.data.updatedAt=new Date().toISOString();client.pending=true;sync();
  if(dirty){
   account=store.accounts[user]=before;client=account[device];show(device);
   return dialog('공간 부족으로 복원 중단','현재 장부를 유지했어요.',close);
  }
  show(device);
 },'취소':()=>{}
 });
}
$('file').onchange=async()=>{
 const file=$('file').files[0];$('file').value='';
 if(!file)return;
 const current=frame;
 try{
  if(!/\.json$/i.test(file.name)||file.size>5*1024*1024)throw Error();
  const raw=await file.text();
  if(current!==frame||!client)return;
  const data=current.contentWindow.normalizeBackup(JSON.parse(raw.replace(/^\uFEFF/,'')));
  if(summary(data)==='합계 확인 필요')throw Error();
  preview(data,'파일에서 복원할까요?');
 }catch{if(current===frame)dialog('불러올 수 없는 파일이에요','5MB 이하의 월간 가계부 JSON 파일인지 확인하세요. 기존 장부는 바뀌지 않았어요.',close)}
};
function historyMenu(){
 const items={};
 account.history.forEach(({data,label},i)=>{if(Date.now()-account.history[i].time<30*86400000)items[(i+1)+'. '+label]=()=>preview(data,'이전 기록으로 돌아갈까요?')});
 dialog('이전 기록',Object.keys(items).length?'최근 30일 이내 최대 10개까지 보여요.':'아직 보관한 기록이 없어요.',{...items,'돌아가기':manage});
}
function manage(){
 const actions={};
 if(conflict()&&!client.offline)actions['두 기록 비교']=compare;
 actions['가계부 다운로드 (.json)']=download;
 actions['가계부 불러오기 (.json)']=()=>{if(canRestore())$('file').click();else dialog('복원 보류','먼저 연결과 저장 상태를 확인하세요.',close)};
 actions['현재 장부 사본 보관']=()=>{if(keepCopy('직접 보관'))historyMenu()};
 actions['이전 기록으로 복원']=historyMenu;
 if(user!=='demo'){
  const profile=store.profiles.find(p=>p.uid===user);
  actions[profile.emailVerified?'복구 이메일 관리':'복구 이메일 등록 (선택)']=()=>{
   if(profile.emailVerified)return dialog('복구 이메일 관리','등록을 해제하면 관리자 확인으로 비밀번호를 재설정할 수 있어요.',{'연습용 이메일 해제':()=>{profile.emailVerified=false;if(!persist())profile.emailVerified=true;manage()},...close});
   dialog('복구 이메일 등록','연습용 주소 '+profile.id+'@example.test로 확인 절차를 체험할 수 있어요.',{'확인하기':()=>verifyEmail(profile,manage),...close});
  };
 }
 dialog('데이터 관리',summary(client.data)+'\nJSON에는 모든 달의 내역이 평문으로 들어가요. 로그인 정보는 제외돼요. 이 시안에는 예제 파일만 사용하세요.',{...actions,...close});
}
$('manage').onclick=()=>{if(frame?.contentWindow.exportLedger)manage()};
$('network').onclick=()=>{if(!client?.data)return;client.offline=!client.offline;sync();if(!client.offline){if(conflict())compare();else show(device)}};
$('refresh').onclick=()=>show(device);
for(const id of ['pc','mobile'])$(id).onclick=()=>show(id);
$('exit').onclick=()=>{
 const leave=()=>{$('file').value='';$('popup').querySelector('div').replaceChildren();$('popup').querySelector('p').textContent='';frame.remove();frame=window.lab=client=account=user=null;$('bar').hidden=true;$('welcome').hidden=false};
 if(user==='demo')return leave();
 if(dirty)return dialog('저장 공간을 확인하세요','나가기 전에 JSON을 내려받으세요.',{'파일 다운로드':download,'나가기':leave,...close});
 if(account.pc.pending||account.mobile.pending)dialog('아직 전송되지 않은 기록이 있어요','같은 탭에서 이 계정으로 다시 들어오면 이어서 확인할 수 있어요.',{'기기 기록을 남기고 나가기':leave,...close});
 else leave();
};
