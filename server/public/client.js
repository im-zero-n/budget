const $=id=>document.getElementById(id);
const form=document.querySelector('form');
window.addEventListener('hashchange',()=>{if(location.hash)location.reload()});
const params=new URLSearchParams(location.hash.slice(1));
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
  if(mode==='login')await current();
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
if(!link){
 form.inert=true;
 try{await current()}catch{}finally{form.inert=false}
}
